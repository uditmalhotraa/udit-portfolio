import { expect, test } from "@playwright/test";

const origin = "https://uditmalhotra.com";
const googleTag = "https://www.googletagmanager.com/gtag/js?id=G-3QB3SPY78D";

// Exercise the real production-origin guard and rendered files, without an external hit.
async function localProduction(context, request, baseURL) {
  const tagRequests = [];
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.href === googleTag) {
      tagRequests.push(url.href);
      return route.fulfill({ contentType: "text/javascript", body: "/* test transport */" });
    }
    if ([origin, "https://preview.example", baseURL].includes(url.origin)) {
      const response = await request.get(baseURL + url.pathname + url.search);
      return route.fulfill({ response });
    }
    return route.abort();
  });
  return tagRequests;
}

async function events(page) {
  return page.frameLocator('iframe[title="Google Analytics"]').locator("body").evaluate(body =>
    Array.from(body.ownerDocument.defaultView.dataLayer || [], command => Array.from(command))
      .filter(command => command[0] === "event").map(([, name, params]) => ({ name, ...params })),
  );
}

test("consent gates the Google tag, persists decisions, and supports withdrawal", async ({ page, context, request, baseURL }) => {
  const requests = await localProduction(context, request, baseURL);
  const notice = page.getByRole("region", { name: "Analytics preferences" });
  const preferences = page.getByRole("button", { name: "Analytics preferences" });
  await page.goto(origin);
  await expect(notice).toBeVisible();
  expect(requests).toHaveLength(0);
  await notice.getByRole("button", { name: "Decline" }).click();
  await page.reload();
  await expect(preferences).toBeVisible();
  await expect(notice).toBeHidden();
  expect(requests).toHaveLength(0);
  await preferences.click();
  await notice.getByRole("button", { name: "Allow" }).click();
  await expect.poll(() => requests.length).toBe(1);
  expect((await events(page)).map(e => e.name)).toEqual(["page_view"]);
  await page.goto(origin + "/privacy-policy/");
  await expect.poll(() => requests.length).toBe(2);
  expect((await events(page))[0].page_location).toBe(origin + "/privacy-policy/");

  await context.addCookies(["_ga", "_ga_3QB3SPY78D"].map(name => ({ name, value: "test-cookie", url: origin })));
  await preferences.click();
  await notice.getByRole("button", { name: "Decline" }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
  expect((await context.cookies()).filter(c => c.name.startsWith("_ga"))).toHaveLength(0);
  await page.reload();
  await expect(preferences).toBeVisible();
  expect(requests).toHaveLength(2);
});

test("development and preview hosts never initialize tracking", async ({ page, context, request, baseURL }) => {
  const requests = await localProduction(context, request, baseURL);
  await context.addInitScript(() => localStorage.setItem("udit-analytics-consent-v1", "granted"));
  for (const site of [baseURL, "https://preview.example"]) {
    await page.goto(site);
    await expect(page.locator("h1")).toHaveText("Terror 2016");
    await expect(page.locator("iframe")).toHaveCount(0);
    await expect(page.locator("[data-analytics-preferences]")).toBeHidden();
  }
  expect(requests).toHaveLength(0);
});

test("one page view per public route, with only public page context", async ({ page, context, request, baseURL }) => {
  const requests = await localProduction(context, request, baseURL);
  await page.goto(origin + "/?q=PRIVATE_SENTINEL#PRIVATE_SENTINEL", { referer: "https://example.invalid/PRIVATE_SENTINEL" });
  await page.getByRole("button", { name: "Allow", exact: true }).click();
  await expect.poll(() => requests.length).toBe(1);
  await page.evaluate(() => {
    history.pushState({}, "", "/work/?client=PRIVATE_SENTINEL");
    document.title = "PRIVATE_SENTINEL";
    history.replaceState({}, "", "/work#PRIVATE_SENTINEL");
    history.pushState({}, "", "/books/");
  });
  await page.goBack();
  await page.goForward();
  const views = await events(page);
  expect(views.map(view => view.page_location)).toEqual(["/", "/work", "/books/", "/work", "/books/"].map(path => origin + path));
  expect(views.every(view => view.name === "page_view")).toBe(true);
  expect(JSON.stringify(views)).not.toContain("PRIVATE_SENTINEL");
  await page.evaluate(() => history.pushState({}, "", "/client/PRIVATE_SENTINEL"));
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("purchase, mobile CTA, social and email clicks use only reviewed event data", async ({ page, context, request, baseURL }) => {
  const requests = await localProduction(context, request, baseURL);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin);
  await page.getByRole("button", { name: "Allow", exact: true }).click();
  await expect.poll(() => requests.length).toBe(1);
  await page.evaluate(() => document.addEventListener("click", event => {
    if (event.target.closest("a")) event.preventDefault();
  }, true));
  for (const region of ["IN", "US"]) {
    await page.getByRole("combobox").selectOption(region);
    for (const name of [/^Get eBook/, /^Get Paperback/, /^Get the book @/i]) {
      await page.getByRole("link", { name }).click();
    }
  }
  await page.getByRole("link", { name: /on Instagram/ }).click();
  const email = page.locator('a[href^="mailto:"]');
  await email.evaluate(a => a.href = "mailto:PRIVATE_SENTINEL@example.invalid?subject=PRIVATE_SENTINEL");
  await email.click();
  const records = await events(page);
  const buys = records.filter(e => e.name === "book_purchase_click");
  expect(buys.map(e => [e.book_format, e.retailer, e.destination_url])).toEqual([
    ["ebook", "Amazon.in", "https://amzn.in/d/3nbRkfs"],
    ["paperback", "Amazon.in", "https://amzn.in/d/6XMNvl9"],
    ["paperback", "Amazon.in", "https://amzn.in/d/6XMNvl9"],
    ["ebook", "Amazon.com", "https://a.co/d/cM1VwkS"],
    ["paperback", "Amazon.com", "https://a.co/d/dOGEEOR"],
    ["paperback", "Amazon.com", "https://a.co/d/dOGEEOR"],
  ]);
  expect(buys.every(e => e.book_title === "Terror 2016" && e.page_location === origin + "/")).toBe(true);
  expect(records.slice(-2)).toMatchObject([{ name: "social_profile_click", platform: "Instagram" }, { name: "contact_email_click" }]);
  expect(records).toHaveLength(9);
  expect(JSON.stringify(records)).not.toMatch(/PRIVATE_SENTINEL|mailto:|gmail\.com/);
});

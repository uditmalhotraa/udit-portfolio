import { expect, test } from "@playwright/test";

test.use({ timezoneId: "America/New_York" });

test.describe("prerendered homepage", () => {
  test.use({ javaScriptEnabled: false });

  test("the initial HTML includes the book, purchase links, and structured data", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Terror 2016" })).toBeVisible();
    await expect(page.getByText(/historical fiction novel by Indian author Udit Malhotra/)).toBeVisible();
    await expect(page.getByRole("link", { name: /^Get eBook/ })).toHaveAttribute("href", worldwide.ebook);
    await expect(page.getByRole("link", { name: /^Get Paperback/ })).toContainText(worldwide.paperbackIsbn);
    await expect(page.getByRole("link", { name: /^Get eBook/ })).toContainText(kindleIsbn);
    const bookData = await page.locator('script[type="application/ld+json"]').textContent();
    expect(JSON.parse(bookData)["@graph"]).toContainEqual(expect.objectContaining({ "@type": "Book", name: "Terror 2016" }));
    await expect(page.locator('head link[rel="preload"][as="image"]')).toHaveCount(1);
  });
});

test("the keyboard skip link focuses main content and keeps the current route", async ({ page }) => {
  await page.goto("/");
  const homeURL = page.url();

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await expect(page).toHaveURL(homeURL);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /^Get eBook/ })).toBeFocused();
});

for (const [title, path] of [
  ["Privacy Policy", "privacy-policy"],
  ["Terms & Conditions", "terms-and-conditions"],
]) {
  test(`${title} opens from the homepage and supports a direct visit`, async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto("/");
    await page.getByRole("link", { name: title }).click();
    await expect(page).toHaveURL(`/${path}/`);

    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(documentWidth).toBeLessThanOrEqual(768);
    await page.getByRole("link", { name: "Home", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Terror 2016" })).toBeVisible();
  });
}

const kindleIsbn = "ISBN: 978-9334436945";
const india = {
  paperbackIsbn: "ISBN: 979-8895418277",
  ebook: "https://amzn.in/d/3nbRkfs",
  paperback: "https://amzn.in/d/6XMNvl9",
  price: "₹499",
};
const worldwide = {
  paperbackIsbn: "ISBN: 978-9334436945",
  ebook: "https://a.co/d/cM1VwkS",
  paperback: "https://a.co/d/dOGEEOR",
  price: "$6.49",
};

for (const [timezoneId, storefront, offers] of [
  ["Asia/Kolkata", "IN", india],
  ["America/New_York", "US", worldwide],
]) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId });

    test("sets the storefront and mobile price without a third-party request", async ({ page, baseURL }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const externalRequests = [];
      page.on("request", (request) => {
        if (new URL(request.url()).origin !== new URL(baseURL).origin) {
          externalRequests.push(request.url());
        }
      });
      await page.goto("/");

      const dropdown = page.getByRole("banner").getByRole("combobox", { name: "Amazon storefront" });
      await expect(dropdown).toHaveValue(storefront);
      await expect(page.getByRole("link", { name: /^Get eBook/ })).toHaveAttribute("href", offers.ebook);
      await expect(page.getByRole("link", { name: /^Get Paperback/ })).toHaveAttribute("href", offers.paperback);
      await expect(page.getByRole("link", { name: /^Get eBook/ })).toContainText(kindleIsbn);
      await expect(page.getByRole("link", { name: /^Get Paperback/ })).toContainText(offers.paperbackIsbn);
      const mobileLink = page.getByRole("link", { name: /^Get the book @/i });
      await expect(mobileLink).toBeVisible();
      await expect(mobileLink).toHaveAttribute("href", offers.paperback);
      await expect(mobileLink).toContainText(offers.price);
      expect(externalRequests).toEqual([]);
    });
  });
}

test.describe("buyers using an India time zone", () => {
  test.use({ timezoneId: "Asia/Kolkata" });

  test("India is selected without replacing the prerendered homepage", async ({ page }) => {
    await page.addInitScript(() => {
      document.addEventListener("readystatechange", () => {
        window.prerenderedMain = document.querySelector("main");
      }, { once: true });
    });
    await page.goto("/");
    await expect(page.getByRole("combobox", { name: "Amazon storefront" })).toHaveValue("IN");
    await expect(page.getByRole("link", { name: /^Get eBook/ })).toHaveAttribute("href", india.ebook);
    expect(await page.evaluate(() => window.prerenderedMain === document.querySelector("main"))).toBe(true);
  });
});

test("the header dropdown updates prices and links for both formats and the mobile buy bar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const dropdown = page.getByRole("banner").getByRole("combobox", { name: "Amazon storefront" });
  const ebook = page.getByRole("link", { name: /^Get eBook/ });
  const paperback = page.getByRole("link", { name: /^Get Paperback/ });
  const mobileLink = page.getByRole("link", { name: /^Get the book @/i });
  await expect(dropdown.getByRole("option")).toHaveText(["IN", "US"]);
  await expect(dropdown).toHaveValue("US");

  for (const [storefront, offers, ebookPrice] of [
    ["IN", india, "₹149"],
    ["US", worldwide, "$3.99"],
  ]) {
    await dropdown.selectOption(storefront);
    await expect(ebook).toHaveAttribute("href", offers.ebook);
    await expect(ebook).toContainText(ebookPrice);
    await expect(ebook).toContainText(kindleIsbn);
    await expect(paperback).toContainText(offers.paperbackIsbn);
    await expect(paperback).toHaveAttribute("href", offers.paperback);
    await expect(paperback).toContainText(offers.price);
    await expect(mobileLink).toHaveAttribute("href", offers.paperback);
    await expect(mobileLink).toContainText(offers.price);
  }
});

test("the brass sweep passes across the photo once and respects reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const sweep = page.locator("[data-hero-sweep]");
  const opacity = () => sweep.evaluate(element => Number(getComputedStyle(element).opacity));
  await expect(sweep).not.toHaveCSS("background-image", "none");
  await expect.poll(opacity, { intervals: [50] }).toBeGreaterThan(0.4);
  await expect.poll(opacity).toBe(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(sweep).toHaveCSS("opacity", "0");
  await expect(sweep).toHaveCSS("transform", "none");
});

test("only manual storefront changes animate the updated prices", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const dropdown = page.getByRole("combobox", { name: "Amazon storefront" });
  const prices = page.locator("[data-storefront-price]");
  const readTransforms = () => prices.evaluateAll(elements =>
    elements.map(element => getComputedStyle(element).transform),
  );
  await expect(dropdown).toHaveValue("US");
  expect(await readTransforms()).toEqual(["none", "none", "none"]);

  await dropdown.selectOption("IN");
  await expect(prices).toHaveText(["₹149", "₹499", "₹499"]);
  await expect.poll(async () => (await readTransforms()).every(value => value !== "none"), {
    intervals: [25],
  }).toBe(true);
  await expect.poll(readTransforms).toEqual(["none", "none", "none"]);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await dropdown.selectOption("US");
  await expect(prices).toHaveText(["$3.99", "$6.49", "$6.49"]);
  expect(await readTransforms()).toEqual(["none", "none", "none"]);
});

for (const [width, height] of [[320, 720], [390, 844], [1440, 900]]) {
  test(`the title overlap and header spacing are correct at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const hero = page.getByRole("region", { name: "Terror 2016" });
    const photo = await hero.getByRole("img").locator("..").boundingBox();
    const tile = await hero.getByRole("heading", { level: 1 }).locator("..").boundingBox();
    const banner = page.getByRole("banner");
    const header = await banner.boundingBox();
    const siteName = await banner.getByRole("link", { name: "Udit Malhotra" }).boundingBox();
    const storefront = banner.getByRole("combobox", { name: "Amazon storefront" });
    const dropdown = await storefront.boundingBox();
    const overlap = tile.y + tile.height - photo.y;

    expect(tile.y).toBeGreaterThan(header.y + header.height);
    expect(tile.y).toBeLessThan(photo.y);
    expect(overlap).toBeGreaterThanOrEqual(20);
    expect(overlap).toBeLessThanOrEqual(32);
    expect(header.x + header.width - dropdown.x - dropdown.width).toBeCloseTo(siteName.x - header.x);
    expect(dropdown.y + dropdown.height / 2).toBeCloseTo(header.y + header.height / 2);
    expect(dropdown.height).toBeGreaterThanOrEqual(48);
    const visibleDropdownHeight = await storefront.evaluate((select) =>
      parseFloat(getComputedStyle(select.parentElement, "::before").height),
    );
    expect(visibleDropdownHeight).toBe(width >= 1024 ? 48 : 36);
    await storefront.focus();
    await expect(storefront).toHaveCSS("outline-style", "none");
    const focusOutline = await storefront.evaluate((select) => {
      const frame = getComputedStyle(select.parentElement, "::before");
      return [frame.outlineStyle, frame.outlineWidth, frame.outlineColor];
    });
    expect(focusOutline).toEqual(["solid", "2px", "rgb(199, 154, 80)"]);
    await expect(banner).toHaveCSS("background-color", "rgb(31, 36, 32)");
    await expect(storefront).toHaveCSS("font-size", "16px");
    await expect(page.getByRole("link", { name: /^Get eBook/ }).getByText(kindleIsbn, { exact: true })).toHaveCSS("font-size", "13px");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    if (width >= 1024) {
      const purchase = await page.getByRole("region", { name: "Get the Book" }).locator("..").boundingBox();
      expect(tile.y).toBeCloseTo(purchase.y);
    }
  });
}

test("the timeline highlights entries on a wide screen and after a height resize", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 760 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const entries = page.getByRole("region", { name: "Chronology" }).getByRole("listitem");
  const centerEntry = (entry) => entry.evaluate((node) => {
    node.scrollIntoView({ block: "center", behavior: "instant" });
  });

  await centerEntry(entries.nth(2));
  await expect(entries.nth(2)).toHaveClass(/\bborder-brass-dark\b/);

  await page.setViewportSize({ width: 1600, height: 460 });
  await centerEntry(entries.nth(1));
  await expect(entries.nth(1)).toHaveClass(/\bborder-brass-dark\b/);
});

for (const [width, height] of [[390, 844], [1440, 900]]) {
  test(`the chronology line follows scroll in both directions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const line = page.locator("[data-chronology-progress]");
    await expect(line).toHaveCSS("visibility", "visible");
    const progress = () => line.evaluate((element) =>
      element.getBoundingClientRect().height / element.offsetHeight,
    );

    await expect.poll(progress).toBeCloseTo(0);
    const start = await line.evaluate((element) =>
      Math.max(0, element.parentElement.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.75),
    );
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), start + 24);
    await expect.poll(progress).toBeGreaterThan(0);
    expect(await progress()).toBeLessThan(1);

    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect.poll(progress).toBeCloseTo(1);

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(progress).toBeCloseTo(0);
  });
}

test("reduced motion clears decorative animation while keeping the chronology readable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const line = page.locator("[data-chronology-progress]");
  const chronology = page.getByRole("region", { name: "Chronology" });
  await expect(line).toHaveCSS("visibility", "hidden");
  await expect(chronology.getByRole("listitem").first()).toBeVisible();
  await expect(page.getByText("LATEST RELEASE")).toHaveCSS("transform", "none");
  await expect(page.locator("[data-hero-image]")).toHaveCSS("transform", "none");
  await expect(chronology).toHaveCSS("opacity", "1");
  await expect(chronology).toHaveCSS("transform", "none");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(line).toHaveCSS("visibility", "visible");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(line).toHaveCSS("visibility", "hidden");
  await expect(chronology).toHaveCSS("transform", "none");
});

test("the About card enters, fades out at the top, and returns when scrolling back", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  const card = page.getByRole("region", { name: "About" });
  const frame = card.locator("..");
  const offset = () => card.evaluate(element =>
    element.getBoundingClientRect().top - element.parentElement.getBoundingClientRect().top,
  );
  const opacity = () => card.evaluate(element => Number(getComputedStyle(element).opacity));
  const scroll = (edge, viewportFraction) => frame.evaluate((element, { edge, viewportFraction }) => {
    const position = element.getBoundingClientRect()[edge] + window.scrollY;
    window.scrollTo({ top: position - window.innerHeight * viewportFraction, behavior: "instant" });
  }, { edge, viewportFraction });

  await scroll("top", 0.85);
  await expect.poll(offset).toBeGreaterThan(10);
  await expect.poll(opacity).toBeLessThan(0.995);
  expect(await opacity()).toBeGreaterThanOrEqual(0.93);

  await scroll("top", 0.45);
  await expect(card).toHaveCSS("opacity", "1");
  await expect.poll(offset).toBeCloseTo(0);

  await scroll("bottom", 0.17);
  await expect.poll(offset).toBeLessThan(-15);
  await expect.poll(opacity).toBeLessThan(0.995);
  expect(await opacity()).toBeGreaterThanOrEqual(0.93);

  await scroll("top", 0.45);
  await expect(card).toHaveCSS("opacity", "1");
  await expect.poll(offset).toBeCloseTo(0);

  await scroll("top", 0.85);
  await expect.poll(offset).toBeGreaterThan(10);
});

test("the mobile purchase link responds to touch and clears feedback when a swipe cancels the press", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const buy = page.getByRole("link", { name: /^Get the book @/i });
  const touch = { pointerType: "touch", isPrimary: true };

  await buy.dispatchEvent("pointerdown", touch);
  await expect(buy).toHaveCSS("transform", "matrix(0.98, 0, 0, 0.98, 0, 0)");
  await buy.dispatchEvent("pointercancel", touch);
  await expect(buy).toHaveCSS("transform", "none");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await buy.dispatchEvent("pointerdown", touch);
  await expect(buy).toHaveCSS("background-color", "rgb(180, 129, 58)");
  await expect(buy).toHaveCSS("transform", "none");
});

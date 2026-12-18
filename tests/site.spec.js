import { expect, test } from "@playwright/test";

test.use({ timezoneId: "America/New_York" });

test("mobile book navigation opens from the header and dismisses after navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open navigation" });
  const drawer = page.getByRole("navigation", { name: "Mobile navigation" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(drawer.getByRole("link")).toHaveText(["Inside the novel", "About", "Contact"]);
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await drawer.getByRole("link", { name: "Inside the novel" }).click();
  await expect(drawer).toBeHidden();
  await expect(page.getByRole("region", { name: "Inside the novel" })).toBeInViewport();
  await toggle.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(toggle).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Book navigation" })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(drawer).toBeHidden();
});

test("book draws the full inlet before the outlet and respects reduced motion", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  const flow = page.locator(".book-flow");
  await flow.scrollIntoViewIfNeeded();
  await expect(flow).toHaveClass(/book-flow-revealed/);
  const inlet = page.locator(".book-desktop-wires .book-wire-reveal").first();
  const outlet = page.locator(".book-output-wire .book-wire-reveal");
  const setTime = ms => flow.evaluate((node, time) => {
    const [cycle] = node.getAnimations();
    cycle.pause();
    cycle.currentTime = time;
  }, ms);
  const offset = path => path.evaluate(node =>
    Number.parseFloat(getComputedStyle(node).strokeDashoffset.replace("calc(", "")),
  );
  await setTime(1350);
  expect(await offset(inlet)).toBeCloseTo(50);
  await setTime(2700);
  expect(await offset(inlet)).toBeCloseTo(0);
  expect(await offset(outlet)).toBeCloseTo(100);
  await setTime(3225);
  await expect(page.locator(".book-desktop-wires .book-wire-ink").first()).toHaveCSS("opacity", "0");
  expect(await offset(outlet)).toBeCloseTo(50);
  const branch = page.locator(".book-fan-wide .book-wire-reveal").first();
  expect(await offset(branch)).toBeCloseTo(100);
  await setTime(4000);
  expect(await offset(branch)).toBeCloseTo(50);
  await setTime(4550);
  expect(await offset(outlet)).toBeCloseTo(0);
  const outletInk = page.locator(".book-output-wire .book-wire-ink");
  await expect(outletInk).toHaveCSS("opacity", "1");
  await setTime(4850);
  await expect(outletInk).toHaveCSS("opacity", "0");
  await setTime(6350);
  expect(await offset(inlet)).toBeCloseTo(50);
  await setTime(9000);
  expect(await offset(branch)).toBeCloseTo(50);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(flow).toHaveCSS("animation-name", "none");
  await expect(page.locator(".book-wire-ink").first()).toBeHidden();
  expect(await page.locator(".book-silk").evaluateAll(layers =>
    layers.map(node => getComputedStyle(node, "::before").animationName),
  )).toEqual(["none", "none"]);
});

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

test("the keyboard skip link focuses main content and keeps the current route", async ({ page, browserName }) => {
  const nextLink = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
  await page.goto("/");
  const homeURL = page.url();

  await page.keyboard.press(nextLink);
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await expect(page).toHaveURL(homeURL);
  await page.keyboard.press(nextLink);
  await expect(page.getByRole("link", { name: "Get the book", exact: true })).toBeFocused();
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
    await expect(page.locator("main")).toHaveCSS("font-family", /Poppins/);
    await expect(page.locator("main h1")).toHaveText(title);
    await expect(page.getByRole("contentinfo")).toHaveCount(0);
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

test("the light sweep passes across the photo once and respects reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.locator(".book-portrait")).toHaveCSS("animation-iteration-count", "infinite");
  expect(await page.locator(".book-silk").evaluateAll(layers =>
    layers.flatMap(node => ["::before", "::after"].map(pseudo => {
      const style = getComputedStyle(node, pseudo);
      return [style.animationIterationCount, style.animationDirection];
    })),
  )).toEqual(Array(4).fill(["infinite", "alternate"]));
  const sweep = page.locator("[data-hero-sweep]");
  const opacity = () => sweep.evaluate(element => Number(getComputedStyle(element).opacity));
  await expect(page.locator(".book-portrait")).toHaveCSS("animation-name", "portrait-swivel");
  await expect(page.locator("h1")).toHaveCSS("font-weight", "700");
  await expect(sweep).not.toHaveCSS("background-image", "none");
  await expect.poll(opacity, { intervals: [50] }).toBeGreaterThan(0.4);
  await expect.poll(opacity).toBe(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(sweep).toHaveCSS("opacity", "0");
  await expect(sweep).toHaveCSS("transform", "none");
  await expect(page.locator(".book-portrait")).toHaveCSS("transform", "none");
  await expect(page.locator(".book-portrait")).toHaveCSS("animation-name", "none");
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
  test(`the book hero and chronology fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.emulateMedia({ reducedMotion: "reduce" });
    const intro = await page.locator(".book-intro").boundingBox();
    const photo = await page.locator(".book-portrait").boundingBox();
    if (width > 720) expect(photo.x).toBeGreaterThan(intro.x + intro.width);
    else expect(photo.y).toBeGreaterThan(intro.y + intro.height);
    await expect(page.locator("h1")).toHaveCSS("font-family", /Poppins/);
    await expect(page.locator("#inside-the-novel article h3")).toHaveText(["Terrorism", "Soldiers", "Nations", "Civilians"]);
    await expect(page.locator(".book-actions")).toBeVisible({ visible: width > 720 });
    await expect(page.locator(".book-chip-row")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(page.locator(".book-chip-row")).toHaveCSS("border-top-width", "0px");
    await expect(page.locator(".book-chip-row li")).toHaveText(["Fear", "Courage", "Loss", "Sacrifice", "Victory"]);
    await page.locator("#chronology summary").click();
    await expect(page.locator("#chronology li strong")).toHaveText(["2 Jan 2016", "2 Jan 2016", "2–4 Jan 2016", "5 Jan 2016", "After"]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test("the About card enters, fades out at the top, and returns when scrolling back", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  const card = page.getByRole("region", { name: "The story behind the book" });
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
  await expect(buy).toHaveCSS("background-color", "rgb(40, 95, 66)");
  await expect(buy).toHaveCSS("transform", "none");
});

test("storefront cartridge has an inset and purchase icons keep their light ink on hover", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("combobox")).toHaveCSS("width", "76px");
  await expect(page.locator(".book-storefront .book-cartridge")).toHaveCSS("right", "10px");
  await expect(page.locator(".book-cartridge")).toHaveCount(3);
  for (const offer of await page.locator(".book-buy").all()) {
    await offer.hover();
    await expect(offer).toHaveCSS("background-color", "rgb(28, 65, 46)");
    await expect(offer.locator(".book-format-icon path").first()).toHaveCSS("fill", "rgb(247, 245, 237)");
    await expect(offer.locator("svg").last().locator("path").first()).toHaveCSS("fill", "rgb(247, 245, 237)");
  }
});

for (const width of [390, 1440]) {
  test(`About navigation lands at the start of its card at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    if (width === 390) await page.getByRole("button", { name: "Open navigation" }).click();
    await page.getByRole("link", { name: "About", exact: true }).click();
    const frame = page.locator("#about-heading");
    await expect(page).toHaveURL(/#about-heading$/);
    await expect.poll(() => frame.evaluate(node => Math.abs(
      node.getBoundingClientRect().top - parseFloat(getComputedStyle(node).scrollMarginTop),
    ))).toBeLessThan(2);
    await expect(page.getByRole("heading", { name: "The story behind the book", exact: true })).toBeInViewport();
  });
}

test("social icons retain their paper color on hover and keyboard focus", async ({ page, browserName }) => {
  const nextLink = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const link of await page.locator(".book-social-link").all()) {
    await link.hover();
    const ink = link.locator("path").first();
    await expect(ink).toHaveCSS("fill", "rgb(247, 245, 237)");
    await page.mouse.move(0, 0);
    await link.focus();
    await page.keyboard.press(nextLink);
    await page.keyboard.press("Shift+" + nextLink);
    await expect(link).toBeFocused();
    await expect(link).toHaveCSS("outline-style", "solid");
    await expect(ink).toHaveCSS("fill", "rgb(247, 245, 237)");
  }
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
});

test("refresh returns to the landing banner after following Contact or scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?edition=paperback#contact");
  const footer = page.locator("footer");
  await expect(footer).toBeInViewport();
  for (const withFragment of [true, false]) {
    if (!withFragment) await footer.scrollIntoViewIfNeeded();
    await page.reload();
    await expect(page).toHaveURL("/?edition=paperback");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(footer).not.toBeFocused();
    await expect(page.getByRole("heading", { level: 1, name: "Terror 2016", exact: true })).toBeInViewport();
  }
  await page.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(footer).toBeInViewport();
  await expect(page).toHaveURL("/?edition=paperback#contact");
});

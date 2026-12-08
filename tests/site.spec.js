import { expect, test } from "@playwright/test";

const countryEndpoint = "https://ipapi.co/country/";
const fallbackEndpoint = "https://ipapi.co/json/";

test.use({ timezoneId: "America/New_York" });

function mockCountry(page, countryCode, status = 200) {
  return page.route(countryEndpoint, (route) =>
    route.fulfill({
      status,
      headers: { "access-control-allow-origin": "*" },
      contentType: "text/plain",
      body: countryCode,
    }),
  );
}

function mockFallbackCountry(page, status, countryCode) {
  return page.route(fallbackEndpoint, (route) =>
    route.fulfill({
      status,
      headers: { "access-control-allow-origin": "*" },
      json: { country_code: countryCode },
    }),
  );
}

test.beforeEach(async ({ page }) => {
  await mockCountry(page, "US");
  await mockFallbackCountry(page, 503);
});

test.describe("prerendered homepage", () => {
  test.use({ javaScriptEnabled: false });

  test("the initial HTML includes the book, purchase links, and structured data", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Terror 2016" })).toBeVisible();
    await expect(page.getByText(/Inspired by actual events/)).toBeVisible();
    await expect(page.getByRole("link", { name: /^Get eBook/ })).toHaveAttribute("href", worldwide.ebook);
    const bookData = await page.locator('script[type="application/ld+json"]').textContent();
    expect(JSON.parse(bookData)).toMatchObject({ "@type": "Book", name: "Terror 2016" });
    await expect(page.locator('head link[rel="preload"][as="image"]')).toHaveCount(1);
  });
});

test("the keyboard skip link focuses main content and keeps the current route", async ({ page }) => {
  await page.goto("/#/");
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
    await expect(page).toHaveURL(`/#/${path}`);

    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(documentWidth).toBeLessThanOrEqual(768);
    await page.getByRole("link", { name: "Home", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Terror 2016" })).toBeVisible();
  });
}

const india = {
  ebook: "https://amzn.in/d/3nbRkfs",
  paperback: "https://amzn.in/d/6XMNvl9",
  price: "₹499",
};
const worldwide = {
  ebook: "https://a.co/d/cM1VwkS",
  paperback: "https://a.co/d/dOGEEOR",
  price: "$6.49",
};

for (const [name, country, status, offers] of [
  ["India", "IN", 200, india],
  ["United States", "US", 200, worldwide],
  ["lookup failure", "IN", 503, worldwide],
]) {
  test(`purchase links and mobile price for ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await mockCountry(page, country, status);
    const lookup = page.waitForResponse(countryEndpoint);
    await page.goto("/");
    expect((await lookup).status()).toBe(status);

    const dropdown = page.getByRole("banner").getByRole("combobox", { name: "Amazon storefront" });
    await expect(dropdown).toHaveValue(offers === india ? "IN" : "US");
    await expect(page.getByRole("link", { name: /^Get eBook/ })).toHaveAttribute("href", offers.ebook);
    await expect(page.getByRole("link", { name: /^Get Paperback/ })).toHaveAttribute("href", offers.paperback);
    const mobileLink = page.getByRole("link", { name: /^Get the book @/i });
    await expect(mobileLink).toBeVisible();
    await expect(mobileLink).toHaveAttribute("href", offers.paperback);
    await expect(mobileLink).toContainText(offers.price);
  });
}

test("India is selected using the JSON lookup when the country endpoint is blocked", async ({ page }) => {
  await mockCountry(page, "", 403);
  await mockFallbackCountry(page, 200, "IN");
  await page.goto("/");
  await expect(page.getByRole("combobox", { name: "Amazon storefront" })).toHaveValue("IN");
  await expect(page.getByRole("link", { name: /^Get eBook/ })).toContainText("₹149");
  await expect(page.getByRole("link", { name: /^Get Paperback/ })).toHaveAttribute("href", india.paperback);
});

test.describe("buyers using an India time zone", () => {
  test.use({ timezoneId: "Asia/Kolkata" });

  test("India stays selected when both IP lookups are blocked", async ({ page }) => {
    await mockCountry(page, "", 403);
    await page.addInitScript(() => {
      document.addEventListener("readystatechange", () => {
        window.prerenderedMain = document.querySelector("main");
      }, { once: true });
    });
    const fallback = page.waitForResponse(fallbackEndpoint);
    await page.goto("/");
    expect((await fallback).status()).toBe(503);
    await expect(page.getByRole("combobox", { name: "Amazon storefront" })).toHaveValue("IN");
    await expect(page.getByRole("link", { name: /^Get eBook/ })).toHaveAttribute("href", india.ebook);
    expect(await page.evaluate(() => window.prerenderedMain === document.querySelector("main"))).toBe(true);
  });

  test("a successful IP lookup takes precedence over the device time zone", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("combobox", { name: "Amazon storefront" })).toHaveValue("US");
    await expect(page.getByRole("link", { name: /^Get Paperback/ })).toHaveAttribute("href", worldwide.paperback);
  });
});

test("the header dropdown updates prices and links for both formats and the mobile buy bar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockCountry(page, "IN");
  await page.goto("/");
  const dropdown = page.getByRole("banner").getByRole("combobox", { name: "Amazon storefront" });
  const ebook = page.getByRole("link", { name: /^Get eBook/ });
  const paperback = page.getByRole("link", { name: /^Get Paperback/ });
  const mobileLink = page.getByRole("link", { name: /^Get the book @/i });
  await expect(dropdown.getByRole("option")).toHaveText(["IN", "US"]);
  await expect(dropdown).toHaveValue("IN");

  for (const [storefront, offers, ebookPrice] of [
    ["US", worldwide, "$3.99"],
    ["IN", india, "₹149"],
  ]) {
    await dropdown.selectOption(storefront);
    await expect(ebook).toHaveAttribute("href", offers.ebook);
    await expect(ebook).toContainText(ebookPrice);
    await expect(paperback).toHaveAttribute("href", offers.paperback);
    await expect(paperback).toContainText(offers.price);
    await expect(mobileLink).toHaveAttribute("href", offers.paperback);
    await expect(mobileLink).toContainText(offers.price);
  }
});

for (const [width, height] of [[320, 720], [390, 844], [1440, 900]]) {
  test(`the title overlap and header spacing are correct at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const hero = page.getByRole("region", { name: "Terror 2016" });
    const photo = await hero.getByRole("img").boundingBox();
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
    await expect(banner).toHaveCSS("background-color", "rgb(31, 36, 32)");
    await expect(storefront).toHaveCSS("font-size", "16px");
    await expect(page.getByText("ISBN: 979-8895418277", { exact: true })).toHaveCSS("font-size", "13px");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    if (width >= 1024) {
      const purchase = await page.getByRole("region", { name: "Get the Book" }).boundingBox();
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

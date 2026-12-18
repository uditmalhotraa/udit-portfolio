import { expect, test } from "@playwright/test";

const origin = "https://uditmalhotra.com";
const pages = [
  ["/", "Terror 2016"],
  ["/privacy-policy/", "Privacy Policy"],
  ["/terms-and-conditions/", "Terms & Conditions"],
];

test.describe("published documents without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const [path, heading] of pages) {
    test(path + " has indexable content and a single canonical identity", async ({ page, request }) => {
      expect((await page.goto(path)).status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
      await expect(page.locator("head title")).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", origin + path);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", origin + path);
      await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute("content", await page.title());
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);

      const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())["@graph"];
      const entities = new Map(graph.map(node => [node["@id"], node]));
      expect(entities.size).toBe(graph.length);
      expect(entities.get(origin + path + "#webpage").url).toBe(origin + path);
      for (const entity of graph) {
        for (const value of Object.values(entity)) {
          if (value?.["@id"]) expect(entities.has(value["@id"])).toBe(true);
        }
      }
      if (path === "/") {
        const book = entities.get(origin + "/#terror-2016");
        expect(entities.get(book.author["@id"]).name).toBe("Udit Malhotra");
        expect(entities.get(origin + "/#author-photo")["@type"]).toBe("ImageObject");
      }
      const targets = await page.locator("a[href], link[href], img[src], script[src]").evaluateAll(nodes =>
        [...new Set(nodes.map(node => node.getAttribute("href") || node.getAttribute("src")))]
          .filter(url => url.startsWith("/") || url.startsWith("#")),
      );
      for (const target of targets) {
        if (target.startsWith("#")) await expect(page.locator(target)).toHaveCount(1);
        else expect((await request.get(target)).status(), target).toBe(200);
      }
    });
  }
});

test("robots and sitemap list precisely the published canonical pages", async ({ page, request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Sitemap: " + origin + "/sitemap.xml");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const urls = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    if (doc.documentElement.namespaceURI !== "http://www.sitemaps.org/schemas/sitemap/0.9") return [];
    return Array.from(doc.querySelectorAll("url > loc"), element => element.textContent);
  }, await sitemap.text());
  expect(urls.sort()).toEqual(pages.map(([path]) => origin + path).sort());
});

test("old bookmarks, directory redirects, and missing paths", async ({ page, request }) => {
  for (const [path] of pages.slice(1)) {
    const redirect = await request.get(path.slice(0, -1) + "?source=test", { maxRedirects: 0 });
    expect(redirect.status()).toBe(301);
    expect(redirect.headers().location).toBe(path + "?source=test");
    await page.goto("/#" + path.slice(0, -1));
    await expect(page).toHaveURL(path);
  }
  for (const path of ["/missing/", "/ulabs", "/ulabs/", "/AGENTS.md", "/PROJECT_CONTEXT.md", "/SEO_CHECKLIST.md"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(await response.text()).toContain('name="robots" content="noindex"');
  }
});

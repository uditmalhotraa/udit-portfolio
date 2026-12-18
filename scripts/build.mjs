import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";
import { missingPage, origin, pages } from "../src/data/pages.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = join(root, "dist");
const serverDir = await mkdtemp(join(root, "node_modules", ".prerender-"));

try {
  await build({ root, build: { ssr: "src/entry-server.jsx", outDir: serverDir, copyPublicDir: false } });
  const { renderPage } = await import(pathToFileURL(join(serverDir, "entry-server.js")).href);
  const client = await build({
    root,
    build: { rollupOptions: { input: {
      site: join(root, "index.html"),
      analytics: join(root, "src/analytics/index.js"),
    } } },
  });
  const analytics = client.output.find(chunk => chunk.type === "chunk" && chunk.isEntry && chunk.name === "analytics");
  if (!analytics) throw new Error("Missing production analytics entry.");

  const template = await readFile(join(dist, "index.html"), "utf8");
  if (!template.includes("<!-- page-head -->") || !template.includes('<div id="root"></div>')) {
    throw new Error("The HTML template is missing its prerender placeholders.");
  }

  for (const page of [...pages, missingPage]) {
    const { head, body } = renderPage(page);
    // Static documents share the stylesheet but do not need the homepage React entry.
    const shell = page.path === "/" ? template : template.replace(/<script\b[^>]*type="module"[^>]*><\/script>/g, "");
    const documentShell = page.noindex ? shell : shell.replace("</body>",
      `<script type="module" src="/${analytics.fileName}"></script>\n  </body>`);
    const html = documentShell.replace("<!-- page-head -->", () => head).replace('<div id="root"></div>', () => body);
    const file = join(dist, page.path.endsWith("/") ? page.path + "index.html" : page.path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, html);
  }

  const urls = pages.filter(page => !page.noindex).map(page => `  <url><loc>${origin}${page.path}</loc></url>`);
  await writeFile(join(dist, "sitemap.xml"), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls, "</urlset>", "",
  ].join("\n"));
} finally {
  await rm(serverDir, { recursive: true, force: true });
}

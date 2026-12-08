import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const serverDir = await mkdtemp(join(root, "node_modules", ".prerender-"));

try {
  await build({
    root,
    build: {
      ssr: "src/entry-server.jsx",
      outDir: serverDir,
      copyPublicDir: false,
    },
  });

  const { renderHomepage } = await import(pathToFileURL(join(serverDir, "entry-server.js")).href);
  const { head, body } = renderHomepage();

  await build({
    root,
    plugins: [
      {
        name: "prerender-homepage",
        transformIndexHtml: {
          order: "post",
          handler(html) {
            const preloadMarker = "<!-- homepage-preload -->";
            const appMarker = '<div id="root"></div>';
            if (!html.includes(preloadMarker) || !html.includes(appMarker)) {
              throw new Error("The homepage HTML is missing its prerender placeholders.");
            }

            return html
              .replace(preloadMarker, () => head)
              .replace(appMarker, () => body);
          },
        },
      },
    ],
  });
} finally {
  await rm(serverDir, { recursive: true, force: true });
}

import { defineConfig } from "vite";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pages } from "./src/data/pages.js";
import react from "@vitejs/plugin-react";

const contentSecurityPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

export default defineConfig({
  appType: "mpa",
  plugins: [
    {
      name: "static-page-paths",
      transformIndexHtml(html, { server, originalUrl }) {
        if (!server) return html;
        const { pathname } = new URL(originalUrl || "/", "http://localhost");
        const page = pages.find(page => pathname === page.path);
        return page ? [{ tag: "title", children: page.title }] : [];
      },
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = new URL(req.url, "http://localhost");
          const page = pages.find(page => page.path === url.pathname || page.path === url.pathname + "/");
          if (page && page.path !== url.pathname) {
            res.writeHead(301, { Location: page.path + url.search }).end();
            return;
          }
          if (page || url.pathname === "/404.html") req.url = "/index.html" + url.search;
          next();
        });
      },
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = new URL(req.url, "http://localhost");
          const page = pages.find(page => page.path === url.pathname + "/");
          if (page) res.writeHead(301, { Location: page.path + url.search }).end();
          else next();
        });
        // Run after Vite serves existing files. Match the Pages custom error document.
        return () => server.middlewares.use(async (req, res, next) => {
          if (req.url?.split("?")[0].endsWith("/index.html")) return next();
          try {
            const body = await readFile(resolve(server.config.root, server.config.build.outDir, "404.html"));
            res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }).end(body);
          } catch (error) {
            next(error);
          }
        });
      },
    },
    react(),
    {
      name: "production-content-security-policy",
      apply: "build",
      transformIndexHtml() {
        return [
          {
            tag: "meta",
            attrs: {
              "http-equiv": "Content-Security-Policy",
              content: contentSecurityPolicy,
            },
            injectTo: "head-prepend",
          },
        ];
      },
    },
  ],
  base: "/",
});

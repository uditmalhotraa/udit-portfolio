# Udit Malhotra’s book site

A React and Vite site for *Terror 2016*. Book content, chronology, and regional purchase links live in `src/features/book/`.

## Local setup

Use Node.js 22.12 or newer. If you use Node.js 20, use version 20.19 or newer.

```sh
npm ci
npm run dev
```

Run `npm run lint` to check the JavaScript. Use `npm run build` to generate `dist/` with prerendered author and legal pages, a custom error page, and an XML sitemap, then `npm run preview` to serve that build locally.

## Smoke tests

```sh
npx playwright install chromium
npm test
```

The tests build the site, serve it on port 4173, and exercise the on-device storefront selection. They cover the homepage with JavaScript disabled, the keyboard skip link, legal routes, regional purchase links, chronology on wide screens, canonical URLs, the sitemap, legacy bookmarks, and missing paths.

## Deployment

The [Vite workflow](.github/workflows/main.yml) runs on pushes to `main`. It installs from the lockfile, checks the JavaScript, builds `dist/`, and publishes that build to the root of the `gh-pages` branch. The deploy step writes `uditmalhotra.com` to `CNAME` on that branch so GitHub Pages keeps the custom domain after each publish. The build also copies `public/CNAME` for manual publishing with `npm run deploy`.

Production builds include a Content Security Policy that allows the site's own assets and connections to the same origin. The storefront default is selected locally from the browser's time zone. Framing restrictions require an HTTP response header, which needs a host or proxy that supports custom headers.

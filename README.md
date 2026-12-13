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

Public pages load their own assets under a Content Security Policy. The separate analytics document has a narrow policy for the Google tag and GA4 collection hosts. The storefront default is selected locally from the browser's time zone. Framing restrictions require an HTTP response header, which needs a host or proxy that supports custom headers.

## Production analytics

The production build loads a small first-party consent and navigation module on public pages. Tracking runs only on the top-level HTTPS origin `https://uditmalhotra.com` after the visitor chooses **Allow**. Development, localhost, preview hosts and error documents are excluded. **Analytics preferences** on the homepage and legal pages lets visitors change a saved choice. Withdrawal removes the Google tag and clears the two GA cookies for this stream. Browsers with storage disabled remember the choice for the current document.

The official gtag.js sends to `G-3QB3SPY78D`. It runs in an empty same-origin frame so automatic history, form and link listeners in the data stream do not observe the public document. Its default page view is disabled. The site sends one manual view for the initial consented page, a different public route (including back/forward), and a restored document. Query strings, fragments, external referrers, free-form titles and unknown paths are excluded. An explicit analytics allowlist covers the three published pages and the future /work and /books/ paths. Use a generic reporting title when adding a public route to that list. The sitemap and publishing inventory decide which pages actually exist.

| Event | Site-supplied details |
|---|---|
| page_view | Public page location, generic reporting title and previous known public location |
| book_purchase_click | Book title, format, retailer, catalog destination URL and public page context. The mobile purchase bar is a paperback click. |
| social_profile_click | Platform name and public page context |
| contact_email_click | Public page context only |

Storefront identity comes from the catalog. Campaign queries and external referrers are deliberately discarded, which limits acquisition attribution. As with GA4 generally, an opted-in request contacts Google and uses technical identifiers such as analytics cookies. The application sends no email address, phone number, free-form text, client name or form contents. Keep advertising and user-provided data collection disabled in the GA property. For this manual implementation, turn off Enhanced measurement in **Admin → Data streams → the web stream** so the stream is limited to the intended interactions and GA system events.

### Validate after an approved deployment

1. On the production homepage choose **Decline**, then reload. In the browser Network panel, filter for `gtag/js` and `g/collect`. There should be no Google requests. Localhost and preview URLs intentionally stay silent.
2. To debug only your own tab, run `sessionStorage.setItem("udit-ga4-debug", "1")` in its developer console and reload. Open **Analytics preferences** and choose **Allow**. Look for the Google tag request for the measurement ID and collection requests. An extension that blocks analytics can prevent delivery.
3. In **GA4 → Admin → Data display → DebugView**, select the debug device. Check one page_view on opening a page and one when navigating to a legal page. Each purchase link, social link or email link should produce its named event once. Inspect the purchase format, retailer, destination and page location. The IN/US selector changes offers on the same page.
4. Remove the tab flag with `sessionStorage.removeItem("udit-ga4-debug")` and reload. In **Reports → Realtime** check event names in the last 30 minutes. Active developer/internal traffic filters can exclude your device. Revoke consent using **Analytics preferences → Decline**, then reload and check that Google requests stop.
5. For ongoing reporting, register event-scoped custom dimensions for the low-cardinality parameters you need, such as book_title, book_format, retailer and platform. A click measures intent to visit the retailer.

[Google page-view measurement](https://developers.google.com/analytics/devguides/collection/ga4/views) · [Google consent guidance](https://developers.google.com/tag-platform/security/guides/consent) · [DebugView](https://support.google.com/analytics/answer/7201382) · [Realtime](https://support.google.com/analytics/answer/9271392)

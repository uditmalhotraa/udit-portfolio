import { createRoot, hydrateRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { BookPage } from "./features/book/BookPage";
import { pages } from "./data/pages.js";
import "./index.css";
import "@fontsource/archivo-narrow/400.css";
import "@fontsource/archivo-narrow/700.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";
import "@fontsource/courier-prime/400.css";
import "@fontsource/stardos-stencil/400.css";
import "@fontsource/stardos-stencil/700.css";

// Only historical HashRouter URLs are translated. Ordinary section anchors stay native.
function followLegacyLink() {
  if (location.pathname !== "/" || !location.hash.startsWith("#/")) return false;
  const legacy = new URL(location.origin + location.hash.slice(1));
  const path = pages.find(page => page.path === legacy.pathname.replace(/\/?$/, "/"))?.path;
  const destination = path ?? "/404.html";
  location.replace(destination + (legacy.search || location.search) + legacy.hash);
  return true;
}

function resetHomepageOnReload() {
  const navigation = performance.getEntriesByType("navigation")[0];
  if (location.pathname !== "/" || navigation?.type !== "reload") return;

  const previousRestoration = history.scrollRestoration;
  history.scrollRestoration = "manual";
  if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);

  // Complete the reset after the browser has restored document focus and layout.
  window.addEventListener("pageshow", () => {
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (active instanceof HTMLElement && active !== document.body) active.blur();
      window.scrollTo({ top: 0, behavior: "instant" });
      history.scrollRestoration = previousRestoration;
    });
  }, { once: true });
}

if (!followLegacyLink()) {
  resetHomepageOnReload();
  window.addEventListener("hashchange", followLegacyLink);
  const root = document.getElementById("root");
  const page = <div className="w-full !h-full scroll-smooth"><BookPage /></div>;
  if (root.hasChildNodes()) {
    hydrateRoot(root, page);
  } else if (import.meta.env.DEV) {
    import("./App.jsx").then(({ default: App }) => {
      // Dev pages mount after the browser's initial fragment lookup.
      flushSync(() => createRoot(root).render(<App path={location.pathname.replace(/\/?$/, "/")} />));
      const target = document.getElementById(location.hash.slice(1));
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ behavior: "instant" });
    });
  }
}

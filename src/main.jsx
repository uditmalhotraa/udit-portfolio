import { createRoot, hydrateRoot } from "react-dom/client";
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

if (!followLegacyLink()) {
  window.addEventListener("hashchange", followLegacyLink);
  const root = document.getElementById("root");
  const page = <div className="w-full !h-full scroll-smooth"><BookPage /></div>;
  if (root.hasChildNodes()) {
    hydrateRoot(root, page);
  } else if (import.meta.env.DEV) {
    import("./App.jsx").then(({ default: App }) => {
      createRoot(root).render(<App path={location.pathname.replace(/\/?$/, "/")} />);
    });
  }
}

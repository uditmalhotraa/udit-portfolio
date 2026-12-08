import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { HashRouter, parsePath } from "react-router-dom";

// Fonts
import "@fontsource/archivo-narrow/400.css";
import "@fontsource/archivo-narrow/700.css";

import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";

import "@fontsource/courier-prime/400.css";

import "@fontsource/stardos-stencil/400.css";
import "@fontsource/stardos-stencil/700.css";

const root = document.getElementById("root");
const { pathname = "/" } = parsePath(window.location.hash.slice(1));
const app = (
  <HashRouter>
    <App />
  </HashRouter>
);

if (pathname === "/" && root.hasChildNodes()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}

import { renderToString } from "react-dom/server";
import { createPath, Router } from "react-router-dom";
import App from "./App.jsx";

const staticNavigator = {
  createHref(to) {
    return `#${typeof to === "string" ? to : createPath(to)}`;
  },
};

export function renderHomepage() {
  const html = renderToString(
    <html>
      <head />
      <body>
        <div id="root">
          <Router location="/" navigator={staticNavigator} static>
            <App />
          </Router>
        </div>
      </body>
    </html>,
  );

  // React puts the responsive hero image preload in the rendered document head.
  const parts = html.match(/<head>([\s\S]*?)<\/head><body>([\s\S]*?)<\/body>/);
  if (!parts) throw new Error("Could not prerender the homepage document.");

  return { head: parts[1], body: parts[2] };
}

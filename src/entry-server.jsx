import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import PageHead from "./PageHead.jsx";

export function renderPage(page) {
  const html = renderToString(<html><head><PageHead page={page} /></head>
    <body><div id="root"><App path={page.path} /></div></body></html>);
  const parts = html.match(/<head>([\s\S]*?)<\/head><body>([\s\S]*?)<\/body>/);
  if (!parts) throw new Error("Could not render " + page.path);
  return { head: parts[1], body: parts[2] };
}

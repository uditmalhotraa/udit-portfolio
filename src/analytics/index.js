import { origin } from "../data/pages.js";
import books from "../features/book/book.json";
import profiles from "../data/social.json";
import { setupConsent } from "./consent.js";

const measurementId = "G-3QB3SPY78D";
const disableKey = "ga-disable-" + measurementId;

// Use only public editorial titles and paths. Never derive parameters from arbitrary URL or DOM text.
const publicRoutes = [
  { path: "/", title: "Author and books" },
  { path: "/privacy-policy/", title: "Privacy Policy" },
  { path: "/terms-and-conditions/", title: "Terms & Conditions" },
  { path: "/work", title: "Work" },
  { path: "/books/", title: "Books" },
];
const pageByPath = new Map(publicRoutes.map(page => [page.path.replace(/\/$/, ""), page]));

function publicPage(url) {
  if (url.origin !== origin || url.hash.startsWith("#/")) return null;
  const path = url.pathname.replace(/\/index\.html$/, "/").replace(/\/$/, "");
  const page = pageByPath.get(path);
  return page ? { page_location: origin + page.path, page_title: page.title } : null;
}

const purchases = new Map();
for (const book of books) {
  for (const region of ["IN", "World"]) {
    for (const [format, linkField] of [["ebook", "linkURLeBook"], ["paperback", "linkURLPaperback"]]) {
      const url = new URL(book[linkField + region]);
      const destination = url.origin + url.pathname;
      purchases.set(destination, {
        book_title: book.name,
        book_format: format,
        retailer: book[format + "Store" + region],
        destination_url: destination,
      });
    }
  }
}
const social = new Map(profiles.map(profile => [profile.link, profile.name]));

// The stream can enable automatic link, form and history listeners in GA Admin.
// Keep the official tag in a same-origin document with no links, forms or router.
// Only reviewed event fields cross into it. First-party analytics cookies still work.
function createTag() {
  const frame = document.createElement("iframe");
  frame.className = "sr-only pointer-events-none";
  frame.tabIndex = -1;
  frame.setAttribute("aria-hidden", "true");
  frame.title = "Google Analytics";
  frame.referrerPolicy = "no-referrer";
  frame.src = "/analytics-frame.html";
  let pending = [];
  let gtag;
  frame.addEventListener("load", () => {
    const host = frame.contentWindow;
    if (!host || !frame.isConnected) return;
    host.dataLayer = [];
    host.gtag = function () { host.dataLayer.push(arguments); };
    gtag = host.gtag;
    gtag("consent", "default", {
      analytics_storage: "denied", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied",
    });
    gtag("consent", "update", { analytics_storage: "granted" });
    gtag("js", new Date());
    for (const args of pending) gtag(...args);
    pending = [];
    const script = host.document.createElement("script");
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
    host.document.head.append(script);
  }, { once: true });
  document.body.append(frame);
  return {
    send(...args) {
      if (gtag) gtag(...args);
      else pending.push(args);
    },
    close() {
      if (gtag) {
        frame.contentWindow[disableKey] = true;
        gtag("consent", "update", { analytics_storage: "denied" });
      }
      pending = [];
      frame.remove();
    },
  };
}

function clearAnalyticsCookies() {
  for (const name of ["_ga", "_ga_" + measurementId.slice(2)]) {
    document.cookie = name + "=; Max-Age=0; Path=/; Secure";
    document.cookie = name + "=; Max-Age=0; Path=/; Domain=" + location.hostname + "; Secure";
  }
}

function startAnalytics() {
  let granted = false;
  let tag;
  let context;
  let referrer = document.referrer ? publicPage(new URL(document.referrer))?.page_location || "" : "";

  function updatePage(restored = false) {
    const page = publicPage(window.location);
    if (!granted || !page) {
      tag?.close();
      tag = null;
      context = null;
      return;
    }
    if (!restored && context?.page_location === page.page_location) return;
    context = { ...page, page_referrer: referrer };
    if (!tag) {
      tag = createTag();
      const config = {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        cookie_domain: location.hostname,
      };
      try {
        if (sessionStorage.getItem("udit-ga4-debug") === "1") config.debug_mode = true;
      } catch { /* Storage is optional for debugging. */ }
      tag.send("set", context);
      tag.send("config", measurementId, config);
    } else {
      tag.send("set", context);
    }
    tag.send("event", "page_view", { ...context, send_to: measurementId });
    referrer = page.page_location;
  }

  setupConsent((allowed, restored) => {
    if (!allowed && granted) {
      referrer = "";
      clearAnalyticsCookies();
    }
    granted = allowed;
    updatePage(restored);
  });

  for (const method of ["pushState", "replaceState"]) {
    const original = history[method];
    history[method] = function (...args) {
      const result = original.apply(this, args);
      updatePage();
      return result;
    };
  }
  window.addEventListener("popstate", () => updatePage());

  function trackClick(event) {
    if (!granted || !context || !tag) return;
    const link = event.target.closest("a[href]");
    if (!link) return;
    const url = new URL(link.href);
    const destination = url.origin + url.pathname;
    let name;
    let params = {};
    if (url.protocol === "mailto:") {
      name = "contact_email_click";
    } else if (purchases.has(destination)) {
      name = "book_purchase_click";
      params = purchases.get(destination);
    } else if (social.has(destination)) {
      name = "social_profile_click";
      params = { platform: social.get(destination) };
    } else {
      return;
    }
    tag.send("event", name, { ...params, ...context, send_to: measurementId });
  }
  document.addEventListener("click", trackClick, true);
  document.addEventListener("auxclick", event => {
    if (event.button === 1) trackClick(event);
  }, true);
}

// The build adds this entry only to published documents. Preview hosts and embedded previews stay inert.
if (import.meta.env.PROD && import.meta.env.MODE === "production" &&
    location.origin === origin && window.top === window && publicPage(location)) {
  startAnalytics();
}

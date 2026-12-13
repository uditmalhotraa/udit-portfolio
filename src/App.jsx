import PropTypes from "prop-types";
import { BookPage } from "./features/book/BookPage";
import { TermsAndConditions } from "./screens/TermsAndConditions";
import { PrivacyPolicy } from "./screens/PrivacyPolicy";

function MissingPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-20 text-ink-dark">
      <h1 className="font-stencil text-3xl">Page not found</h1>
      <a href="/" className="mt-4 inline-block text-brass-dark underline">Back to home</a>
    </main>
  );
}

const screens = {
  "/": <BookPage />,
  "/privacy-policy/": <PrivacyPolicy />,
  "/terms-and-conditions/": <TermsAndConditions />,
};

export default function App({ path }) {
  return <div className="w-full !h-full scroll-smooth">{screens[path] ?? <MissingPage />}</div>;
}

App.propTypes = { path: PropTypes.string.isRequired };

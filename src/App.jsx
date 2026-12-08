import { Link, Routes, Route } from "react-router-dom";
import { BookPage } from "./features/book/BookPage";
import { TermsAndConditions } from "./screens/TermsAndConditions";
import { PrivacyPolicy } from "./screens/PrivacyPolicy";
import ScrollToTop from "./components/ScrollToTop";

function App() {
  return (
    <>
      <div className="w-full !h-full scroll-smooth">
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<BookPage />} />
          <Route
            path="/terms-and-conditions"
            element={<TermsAndConditions />}
          />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route
            path="*"
            element={
              <main className="mx-auto max-w-2xl px-5 py-20 text-ink-dark">
                <h1 className="font-stencil text-3xl">Page not found</h1>
                <Link to="/" className="mt-4 inline-block text-brass-dark underline">
                  Back to home
                </Link>
              </main>
            }
          />
        </Routes>
      </div>
    </>
  );
}

export default App;

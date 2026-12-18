import PropTypes from "prop-types";
import { AuthorBrand } from "./AuthorBrand";
import { AnalyticsPreferences } from "./AnalyticsPreferences";

export const LegalPageLayout = ({ title, lastUpdated, children }) => (
  <div className="book-site legal-page">
    <header className="legal-header">
      <nav aria-label="Site navigation">
        <AuthorBrand />
        <a className="legal-home" href="/"><span aria-hidden="true">←</span> Home</a>
      </nav>
    </header>
    <main className="legal-copy">
      <div className="legal-heading">
        <h1>{title}</h1>
        <p>Last Updated: {lastUpdated}</p>
      </div>
      {children}
      <AnalyticsPreferences />
    </main>
  </div>
);

LegalPageLayout.propTypes = {
  title: PropTypes.string.isRequired,
  lastUpdated: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

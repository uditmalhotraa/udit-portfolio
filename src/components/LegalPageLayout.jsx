import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { Header } from "./Header";

export const LegalPageLayout = ({ title, lastUpdated, children }) => (
  <div className="relative flex min-h-screen w-full flex-col !select-none bg-panel-dark">
    <Header />
    <main className="mx-auto w-full max-w-4xl break-words rounded-xl px-8 pb-8 pt-24 text-ink-dark shadow-lg md:px-12 md:pb-12 md:pt-28 lg:pt-36">
      <Link
        to="/"
        className="mb-2 inline-flex items-center gap-2 text-lg hover:underline"
      >
        <span aria-hidden="true">←</span>
        Home
      </Link>
      <h1 className="mb-2 text-3xl font-bold">{title}</h1>
      <p className="mb-8 text-sm">Last Updated: {lastUpdated}</p>
      {children}
    </main>
  </div>
);

LegalPageLayout.propTypes = {
  title: PropTypes.string.isRequired,
  lastUpdated: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

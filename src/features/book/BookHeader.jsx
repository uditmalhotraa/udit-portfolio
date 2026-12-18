import { CartridgeIcon } from "../../components/icons/CartridgeIcon";
import PropTypes from "prop-types";
import { AuthorBrand } from "../../components/AuthorBrand";

const sectionLinks = <>
  <a href="#inside-the-novel">Inside the novel</a>
  <a href="#about-heading">About</a>
  <a href="#contact">Contact</a>
</>;

export function BookHeader({ storefront, onChange }) {
  return <header className="book-header">
    <AuthorBrand />
    <nav className="book-nav" aria-label="Book navigation">{sectionLinks}</nav>
    <div className="book-storefront">
      <select aria-label="Amazon storefront" value={storefront} onChange={event => onChange(event.target.value)}>
        <option value="IN">IN</option>
        <option value="US">US</option>
      </select>
      <CartridgeIcon />
    </div>
    <button className="book-menu-toggle" popoverTarget="book-menu" aria-label="Open navigation">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <path d="M3 6h18M3 12h18M3 18h18" />
      </svg>
    </button>
    <nav id="book-menu" className="book-drawer" popover="auto" aria-label="Mobile navigation">
      <button className="book-menu-close" popoverTarget="book-menu" popoverTargetAction="hide" aria-label="Close navigation">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
      {sectionLinks}
    </nav>
    <script async src="/book-menu.js" />
  </header>;
}
BookHeader.propTypes = { storefront: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired };

import PropTypes from "prop-types";

const Chip = ({ text, className = "" }) => (
  <div
    className={`${className} text-ink font-display bg-neutral-secondary-medium box-border border border-default-medium shadow-xs font-medium leading-4 rounded-full text-xs px-2.5 py-1 focus:outline-none`}
  >
    {text}
  </div>
);

Chip.propTypes = {
  text: PropTypes.string.isRequired,
  className: PropTypes.string,
};

export default Chip;

import PropTypes from "prop-types";

export const Header = ({ children }) => {
  return (
    <header className="fixed inset-x-4 top-4 z-50 flex h-14 items-center justify-between gap-2 rounded-[16px] border border-rule-dark bg-panel-dark px-5 shadow-sm lg:h-16 lg:px-4">
      <a
        href="/"
        className="!font-stencil font-[700] uppercase text-lg lg:text-2xl tracking-wider text-field-dark"
      >
        Udit<span className="ml-[2px] font-[400]"> Malhotra</span>
      </a>
      {children}
    </header>
  );
};

Header.propTypes = {
  children: PropTypes.node,
};

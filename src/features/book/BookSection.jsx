import PropTypes from "prop-types";

const CARD =
  "z-10 flex flex-col px-4 md:px-6 rounded-2xl w-full h-auto border shadow-container border-rule-dark backdrop-blur-sm bg-panel-dark/[0.85]";

const CARD_HEADING =
  "font-stencil uppercase tracking-label text-2xl font-regular text-field-dark";

export const BookSection = ({ title, id, children }) => (
  <section aria-labelledby={id} className={CARD}>
    <h2 id={id} className={`${CARD_HEADING} mb-4 pt-5`}>
      {title}
    </h2>
    {children}
  </section>
);

BookSection.propTypes = {
  title: PropTypes.string.isRequired,
  id: PropTypes.string.isRequired,
  children: PropTypes.node,
};

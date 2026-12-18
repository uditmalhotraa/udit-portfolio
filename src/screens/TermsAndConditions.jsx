import { LegalPageLayout } from "../components/LegalPageLayout";

export const TermsAndConditions = () => {
  return (
    <LegalPageLayout title="Terms & Conditions" lastUpdated="19 Sep 2026">
      <p className="leading-relaxed mb-6">
        Welcome to <span className="font-semibold">uditmalhotra.com</span>{" "}
        (“we,” “our,” “us”). By accessing or using{" "}
        <span className="font-semibold">uditmalhotra.com</span>, you agree to
        these Terms & Conditions. Please read them carefully. If you do not
        agree, please do not use the website.
      </p>

      {/* Section 1 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        1. Use of Website
      </h2>
      <p className="leading-relaxed">
        You agree to use this website only for lawful purposes and in a
        manner that does not infringe the rights of others or restrict their
        use of the website.
      </p>

      {/* Section 2 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        2. Content
      </h2>
      <p className="leading-relaxed mb-3">
        All content on this website, including text, videos, images, and
        resources, is created by{" "}
        <span className="font-semibold">Udit Malhotra</span>.
      </p>

      <p className="font-medium mb-1">
        You may:
      </p>
      <ul className="list-disc list-inside mb-4">
        <li>
          View and share content for personal, informational, and
          educational purposes.
        </li>
      </ul>

      <p className="font-medium mb-1">
        You may not:
      </p>
      <ul className="list-disc list-inside mb-4">
        <li>
          Copy, reuse, or distribute content for commercial purposes without
          permission.
        </li>
      </ul>

      <p className="mb-6">
        For permission inquiries, contact:{" "}
        <a className="font-semibold" href="mailto:contact@uditmalhotra.in">contact@uditmalhotra.in</a>
      </p>

      {/* Section 3 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        3. Payments & Contributions
      </h2>

      <p className="leading-relaxed mb-3">
        This website may allow voluntary contributions/payments to support
        the content.
      </p>

      <ul className="list-disc list-inside mb-6">
        <li>Payments are voluntary and non-refundable</li>
        <li>
          Payments do not guarantee special privileges, ownership, or
          decision rights
        </li>
        <li>Payments are processed securely</li>
        <li>We do not store your card/payment details</li>
      </ul>

      {/* Section 4 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        4. No Professional Advice
      </h2>
      <p className="leading-relaxed">
        The content provided is for educational and informational purposes
        only. It should not be treated as financial, legal, medical, or
        professional advice.
      </p>

      {/* Section 5 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        5. Limitation of Liability
      </h2>

      <p className="leading-relaxed mb-3">
        We are not responsible for:
      </p>

      <ul className="list-disc list-inside mb-6">
        <li>
          Any loss, damage, or inconvenience caused by using this website
        </li>
        <li>Errors, interruptions, or inaccuracies</li>
        <li>
          Third-party service failures (payment gateways, hosting, etc.)
        </li>
      </ul>

      <p className="mb-6">
        You use the website at your own risk.
      </p>

      {/* Section 6 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        6. Third-Party Links
      </h2>
      <p className="leading-relaxed">
        This website may contain links to external websites. We do not
        control or endorse their content or privacy practices.
      </p>

      {/* Section 7 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        7. Changes to Terms
      </h2>
      <p className="leading-relaxed">
        We may update these Terms from time to time. Continued use of the
        website means you accept the updated Terms.
      </p>

      {/* Section 8 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        8. Contact
      </h2>
      <p className="leading-relaxed">
        For any questions regarding these Terms, contact:
        <br />
        📩 <a className="font-semibold" href="mailto:uditmalhotra05@gmail.com">uditmalhotra05@gmail.com</a>
        <br />
        🌐 <span className="font-semibold">uditmalhotra.com</span>
      </p>
    </LegalPageLayout>
  );
};

import { LegalPageLayout } from "../components/LegalPageLayout";

export const PrivacyPolicy = () => {
  return (
    <LegalPageLayout title="Privacy Policy" lastUpdated="13 Dec 2026">
      <p className="leading-relaxed mb-6">
        We respect your privacy. This Privacy Policy explains how{" "}
        <span className="font-semibold">uditmalhotra.com</span> (“we,” “our,”
        “us”) collects, uses, and protects your information when you use{" "}
        <span className="font-semibold">uditmalhotra.com</span>.
      </p>

      {/* Section 1 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        1. Information We Collect
      </h2>

      <p className="font-medium mb-1">
        Information You Provide
      </p>
      <ul className="list-disc list-inside mb-4">
        <li>Name (if voluntarily provided)</li>
        <li>Email (if contacting or subscribing)</li>
        <li>Payment information (handled by payment gateway)</li>
      </ul>

      <p className="font-medium mb-1">
        Automatically Collected Data
      </p>
      <ul className="list-disc list-inside mb-4">
        <li>IP address</li>
        <li>Browser type</li>
        <li>Pages visited</li>
        <li>Device information</li>
      </ul>

      <p className="mb-6">
        This is standard analytics information used to improve the website.
      </p>

      <p className="mb-6">
        The book page uses your browser’s time zone to select the initial
        Amazon storefront. This happens on your device. You can change the
        storefront using the IN / US menu in the header.
      </p>

      {/* Section 2 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        2. Payments & Financial Data
      </h2>

      <p className="leading-relaxed mb-3">
        If you make a payment or contribution:
      </p>

      <ul className="list-disc list-inside mb-6">
        <li>Your payment provider processes the transaction</li>
        <li>We do not store card or banking details</li>
        <li>
          Transaction details may be securely stored by the payment provider
        </li>
      </ul>

      <p className="mb-6">
        Refer to your payment provider’s privacy policy for more details.
      </p>

      {/* Section 3 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        3. Use of Information
      </h2>

      <p className="mb-3">
        We may use collected information to:
      </p>

      <ul className="list-disc list-inside mb-6">
        <li>Operate and improve the website</li>
        <li>Respond to inquiries</li>
        <li>Manage voluntary contributions</li>
        <li>Analyze website performance</li>
        <li>Prevent fraud or misuse</li>
      </ul>

      <p className="mb-6">
        We do not sell or rent your personal information.
      </p>

      {/* Section 4 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        4. Cookies
      </h2>

      <p className="leading-relaxed mb-6">
        We save your analytics choice in your browser. If you allow Google
        Analytics, it uses cookies to measure visits to public pages and clicks
        on book, social profile, and email links. You can decline or withdraw
        consent through Analytics preferences. The site sends the type of
        email click without including the address or message.
      </p>

      {/* Section 5 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        5. Data Security
      </h2>

      <p className="leading-relaxed mb-6">
        We use reasonable security measures to protect your information.
        However, no internet transmission is 100% secure, and we cannot
        guarantee absolute security.
      </p>

      {/* Section 6 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        6. Third-Party Services
      </h2>

      <p className="leading-relaxed mb-6">
        We may use analytics tools, payment gateways, and hosting providers.
        These third parties have their own privacy policies.
      </p>

      {/* Section 7 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        7. Children’s Privacy
      </h2>

      <p className="leading-relaxed mb-6">
        This website is not intended for children under 13. We do not
        knowingly collect data from children.
      </p>

      {/* Section 8 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        8. Changes to Privacy Policy
      </h2>

      <p className="leading-relaxed mb-6">
        We may update this policy occasionally. Continued use of the website
        means you accept the updated policy.
      </p>

      {/* Section 9 */}
      <h2 className="text-xl font-semibold mt-8 mb-2">
        9. Contact
      </h2>

      <p className="leading-relaxed">
        If you have any questions regarding this Privacy Policy, contact:
        <br />
        📩 <a className="font-semibold" href="mailto:uditmalhotra05@gmail.com">uditmalhotra05@gmail.com</a>
        <br />
        🌐 <span className="font-semibold">uditmalhotra.com</span>
      </p>
    </LegalPageLayout>
  );
};

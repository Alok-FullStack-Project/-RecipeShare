// PrivacyPage.jsx
// Vite + React + Tailwind — Default export a component

import React from 'react';

export default function Privacy() {
  const effectiveDate = 'October 29, 2025';

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white shadow-md rounded-2xl p-8 space-y-6">
        <header>
          <h1 className="text-3xl font-bold">Privacy Policy</h1>
          <p className="text-sm text-gray-600 mt-1">
            Effective date: {effectiveDate}
          </p>
        </header>

        <section className="prose prose-sm max-w-none">
          <p>
            We value your privacy. This Privacy Policy explains how we collect,
            use, disclose, and protect information when you use our website and
            services.
          </p>

          <h2>1. Information we collect</h2>
          <ul>
            <li>
              <strong>Personal information:</strong> name, email address, phone
              number when you provide them (e.g., contact forms).
            </li>
            <li>
              <strong>Usage data:</strong> pages visited, time spent,
              device/browser info collected automatically via analytics.
            </li>
            <li>
              <strong>Uploaded content:</strong> files or images you upload
              (e.g., avatars). We store these on our servers or a configured
              cloud storage provider.
            </li>
          </ul>

          <h2>2. How we use your information</h2>
          <ul>
            <li>To provide, maintain, and improve our services.</li>
            <li>To respond to your inquiries and communicate updates.</li>
            <li>To detect and prevent fraud, abuse, or technical issues.</li>
          </ul>

          <h2>3. Cookies and tracking</h2>
          <p>
            We and our third-party partners may use cookies, web beacons, and
            similar technologies to collect information about your browsing
            behavior. You can control cookie settings through your browser
            preferences.
          </p>

          <h2>4. Third-party services</h2>
          <p>
            We may share information with third-party providers that perform
            services on our behalf (hosting, analytics, email delivery). These
            providers are bound by contract to protect your information.
          </p>

          <h2>5. Data retention</h2>
          <p>
            We retain personal data only for as long as necessary to fulfill the
            purposes outlined in this policy or as required by law.
          </p>

          <h2>6. Security</h2>
          <p>
            We implement reasonable technical and organizational measures to
            protect your information, but no system is completely secure. If a
            breach occurs we will notify you and appropriate authorities as
            required by law.
          </p>

          <h2>7. Your rights</h2>
          <p>
            Depending on your jurisdiction, you may have rights to access,
            correct, or delete your personal data. To exercise these rights,
            contact us using the information below.
          </p>

          <h2>8. Children's privacy</h2>
          <p>
            Our service is not directed to children under 13 (or applicable
            minimum age). We do not knowingly collect personal data from
            children.
          </p>

          <h2>9. Changes to this policy</h2>
          <p>
            We may update this Privacy Policy from time to time. We will post
            the revised policy with the updated effective date.
          </p>

          <h2>10. Contact</h2>
          <p>
            If you have questions about this policy, contact us at:
            <br />
            <a href="mailto:privacy@example.com" className="underline">
              privacy@example.com
            </a>
          </p>
        </section>

        <footer className="text-xs text-gray-500">
          <p>Last updated: {effectiveDate}</p>
        </footer>
      </div>
    </div>
  );
}

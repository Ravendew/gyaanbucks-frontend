import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage/InfoPage';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How GyaanBucks uses browser-side calculations, analytics, hosting logs, local storage and third-party services.',
  alternates: { canonical: 'https://gyaanbucks.com/privacy' },
};

export default function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Legal & Privacy"
      title="Privacy Policy"
      description="An accurate overview of information processing on the current GyaanBucks frontend calculator website."
      path="/privacy"
      lastUpdated="6 December 2026"
      toc={[
        { id: 'calculator-inputs', label: 'Calculator inputs' },
        { id: 'analytics', label: 'Analytics' },
        { id: 'storage', label: 'Cookies and storage' },
        { id: 'hosting', label: 'Hosting and logs' },
        { id: 'cms', label: 'Blog and administration' },
        { id: 'advertising', label: 'Advertising status' },
        { id: 'contact', label: 'Contact and choices' },
      ]}
    >
      <section id="calculator-inputs">
        <h2>Calculator inputs</h2>
        <p>Published calculator logic is designed to process entered values in the browser. GyaanBucks does not require an account to use these tools.</p>
        <p>The current application does not intentionally send calculator field values to Google Analytics. However, users should not enter passwords, account credentials or unnecessary sensitive personal information into any web calculator.</p>
      </section>
      <section id="analytics">
        <h2>Google Analytics and Search Console</h2>
        <p>Google Analytics loads only after you allow optional analytics using Privacy choices. You can withdraw your choice using Privacy settings. Depending on Google’s implementation, browser settings, consent state and region, it may process information such as page URLs, device or browser details, approximate location derived from network information and interaction data.</p>
        <p>Google Search Console ownership is verified using a meta tag. That verification tag itself is not a calculator-input collection mechanism.</p>
      </section>
      <section id="storage">
        <h2>Cookies and browser storage</h2>
        <p>Google services may use cookies or similar identifiers according to their policies and the visitor’s browser or consent settings. The Love Calculator uses local storage under the key <code>loveMusicPlayed</code> to remember whether its optional music interaction has been used.</p>
        <p>See the <Link href="/cookie-policy">Cookie Policy</Link> for the current technology inventory and privacy controls.</p>
      </section>
      <section id="hosting">
        <h2>Hosting and server logs</h2>
        <p>The site is hosted on Vercel. Hosting infrastructure may process request information such as IP address, user agent, requested path, timestamp and diagnostic or security data. Retention and processing by hosting and third-party providers are governed by their own terms and policies.</p>
      </section>
      <section id="cms">
        <h2>Blog and administration</h2>
        <p>GyaanBucks uses Supabase for blog content, media and administrator authentication. Public readers do not need an account. Administrator account identifiers, sessions, article revisions and administrative activity records may be processed to operate and secure the CMS. The editor can store draft recovery data in browser storage. Published articles and their selected media are intended for public access.</p>
      </section>
      <section id="advertising">
        <h2>AdSense verification and advertising status</h2>
        <p>The website includes a Google AdSense publisher configuration. The associated advertising script is not loaded. GyaanBucks ad placements and ad-unit IDs are currently disabled, so the centralized AdSlot component does not render ad units or reserve advertising space.</p>
        <p>If advertising is activated later, the privacy and consent implementation must be reviewed before launch, including requirements that vary by market. Future advertising technology is not described here as currently active ad delivery.</p>
      </section>
      <section id="contact">
        <h2>Contact messages and privacy choices</h2>
        <p>If you email GyaanBucks, your email address and message are handled by your chosen email provider and the receiving mailbox. Do not include sensitive credentials or unnecessary financial data.</p>
        <p>You can use browser controls to limit cookies or clear local storage, although doing so may affect preferences or third-party service behavior. Privacy questions can be sent through the <Link href="/contact">contact page</Link>.</p>
        <p>You may contact us with questions about your information or requests relating to applicable privacy rights. Please describe your request without sharing unnecessary personal information. We may need to confirm your identity before addressing a request involving personal data.</p>
      <p>Emails and administrative records may be retained as needed to respond to requests, maintain security or meet applicable obligations. Exact retention periods depend on the records and provider settings. Third-party privacy information is available from <a href="https://policies.google.com/privacy">Google</a>, <a href="https://vercel.com/legal/privacy-policy">Vercel</a> and <a href="https://supabase.com/privacy">Supabase</a>.</p></section>
    </InfoPage>
  );
}

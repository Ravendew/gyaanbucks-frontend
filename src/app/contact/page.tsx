import type { Metadata } from 'next';
import InfoPage from '@/components/InfoPage/InfoPage';

export const metadata: Metadata = {
  title: 'Contact GyaanBucks',
  description: 'Contact GyaanBucks about calculator errors, outdated information, accessibility or general feedback.',
  alternates: { canonical: 'https://gyaanbucks.com/contact' },
};

const contactHref = 'mailto:support@gyaanbucks.com?subject=GyaanBucks%20website%20feedback&body=Page%20URL%3A%20%0A%0AIssue%20or%20question%3A%20%0A%0AExpected%20result%20(if%20applicable)%3A%20%0A%0AActual%20result%20(if%20applicable)%3A%20';

export default function ContactPage() {
  return (
    <InfoPage
      eyebrow="Contact"
      title="Report an issue or send feedback"
      description="Use our support email for calculator corrections, outdated information, accessibility issues, business enquiries or general feedback."
      path="/contact"
      lastUpdated="6 December 2026"
    >
      <section id="email">
        <h2>Email GyaanBucks</h2>
        <p><a href={contactHref}>Email support@gyaanbucks.com</a></p>
        <p>The link opens your email application with a suggested subject and message. You can also copy the address into your preferred email service. Please include enough detail for us to understand your question; response times may vary.</p>
      </section>
      <section id="topics">
        <h2>What you can report</h2>
        <ul>
          <li>Incorrect calculator results or formulas.</li>
          <li>Outdated platform fees, official rules or supporting information.</li>
          <li>Broken links or unclear explanations.</li>
          <li>Keyboard, screen-reader, mobile or other accessibility issues.</li>
          <li>Business enquiries and general website feedback.</li>
        </ul>
      </section>
      <section id="helpful-details">
        <h2>Helpful details to include</h2>
        <p>Include the calculator name, page URL, non-sensitive example inputs, expected result, actual result and an official reference when one is available.</p>
        <blockquote><p>Do not send passwords, account credentials, payment details, government identifiers or sensitive personal financial information.</p></blockquote>
      <p>For a display problem, tell us your browser, device and the action that caused it. For a calculation question, use a fictional example with the same mathematical properties rather than sending private records. A screenshot with personal details removed can also help.</p></section>
    </InfoPage>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage/InfoPage';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'Current cookies, browser storage, analytics and future advertising consent preparation for GyaanBucks.',
  alternates: { canonical: 'https://gyaanbucks.com/cookie-policy' },
};

export default function CookiePolicyPage() {
  return (
    <InfoPage
      eyebrow="Legal & Privacy"
      title="Cookie Policy"
      description="The current technology inventory for cookies, local storage and third-party scripts used by GyaanBucks."
      path="/cookie-policy"
      lastUpdated="6 December 2026"
      toc={[
        { id: 'current-technologies', label: 'Current technologies' },
        { id: 'analytics', label: 'Analytics' },
        { id: 'local-storage', label: 'Local storage' },
        { id: 'advertising', label: 'Advertising status' },
        { id: 'choices', label: 'Your choices' },
        { id: 'future-consent', label: 'Future consent plan' },
      ]}
    >
      <section id="current-technologies"><h2>Current website technologies</h2><p>The site can use browser storage and third-party scripts for analytics, preferences, publisher verification, security and hosting. The exact cookies created by third parties can vary by browser, region, consent state and provider implementation.</p></section>
      <section id="analytics"><h2>Google Analytics</h2><p>Google Analytics is loaded only after you allow optional analytics in Privacy choices. It may use cookies or similar identifiers to distinguish visits and understand aggregate usage, subject to Google’s policies and applicable browser or consent controls.</p></section>
      <section id="local-storage"><h2>Preference storage</h2><p>The Love Calculator uses local storage named <code>loveMusicPlayed</code> for its optional music preference. Local storage is stored by the browser and is not itself an advertising cookie. The administrator CMS also uses authentication session cookies and local draft recovery storage for its editing workflow.</p></section>
      <section id="advertising"><h2>AdSense and current advertising status</h2><p>The AdSense publisher ID is retained, but its script is not loaded. However, GyaanBucks advertising is globally disabled, no live ad-unit IDs are configured in the centralized advertising system, and disabled AdSlot components render no ad element or reserved space.</p><p>Advertising cookies or consent requirements that would apply after future monetization must not be described as active ad delivery today.</p></section>
      <section id="choices"><h2>Browser and privacy choices</h2><p>Most browsers allow users to block or delete cookies and clear local storage. Blocking third-party technologies may change analytics behavior or some preferences. Google also provides controls for applicable account and advertising settings.</p><p>For more information, read the <Link href="/privacy">Privacy Policy</Link> or use the <Link href="/contact">contact page</Link>.</p><p>Clearing site data may remove your saved preferences and, for administrators, sign you out or remove locally recovered drafts. You can also review <a href="https://myadcenter.google.com/">Google advertising preferences</a> and <a href="https://policies.google.com/technologies/cookies">Google’s cookie information</a>.</p></section>
      <section id="future-consent"><h2>Consent preparation for future markets</h2><p>Use Privacy settings to change your analytics choice at any time. Your choice is stored locally under gyaanbucks-analytics-consent-v1. Before enabling advertising, we will review applicable consent requirements and integrate a suitable certified platform. Browser controls can help manage stored data, but they are not a substitute for consent controls where those are required.</p><p>A certified consent-management platform is not currently described as active on this website.</p></section>
    </InfoPage>
  );
}

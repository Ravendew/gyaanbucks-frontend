import { businessUnpublishedPreviewEnabled } from '@/config/localBusinessPreview';
import type { Metadata } from 'next';
import PrivacyControls from '@/components/PrivacyControls/PrivacyControls';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://gyaanbucks.com'),

  verification: {
    google: 'r8JWV6EQHqua6mVFE7yxPvIY_5lKo_2yqpBt3-pvHWs',
  },

  title: {
    default: 'GyaanBucks - Free Online Calculators',
    template: '%s | GyaanBucks',
  },

  description:
    'Use free online calculators for age, dates, school admission, mortgage planning and everyday questions.',

  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },

  authors: [{ name: 'GyaanBucks', url: 'https://gyaanbucks.com' }],
  creator: 'GyaanBucks',
  publisher: 'GyaanBucks',

  alternates: {
    canonical: '/',
  },

  openGraph: {
    title: 'GyaanBucks - Free Online Calculators',
    description:
      'Use helpful age, date, school admission and mortgage calculators online.',
    url: '/',
    siteName: 'GyaanBucks',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'GyaanBucks - Free Online Calculators',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },

  twitter: {
    card: 'summary_large_image',
    title: 'GyaanBucks - Free Online Calculators',
    description: 'Use practical calculators online without an account.',
    images: ['/og-image.png'],
  },

  robots: {
    index: true,
    follow: true,
  },

  category: 'education',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>

      <body>
        {businessUnpublishedPreviewEnabled && <div role="status" style={{padding:'10px',background:'#fff3cd',color:'#573b00',textAlign:'center'}}>LOCAL RELEASE TEST — not published, not approved for indexing</div>}
        {children}
        <PrivacyControls trackingEnabled={!businessUnpublishedPreviewEnabled} />
      </body>
    </html>
  );
}

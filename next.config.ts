import { execFileSync } from 'node:child_process';
import type { NextConfig } from 'next';

const releaseMode = process.env.NEXT_PUBLIC_BUSINESS_RELEASE_MODE ?? '';
if (!['', 'off', 'qa', 'launch'].includes(releaseMode)) throw new Error('Invalid NEXT_PUBLIC_BUSINESS_RELEASE_MODE');
if (releaseMode === 'qa' && (process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV))) throw new Error('Business QA mode is local-only and cannot be deployed to Vercel.');
if (releaseMode === 'launch') {
  // Direct next build/start cannot bypass the existing publication gate.
  execFileSync(process.execPath, ['--experimental-strip-types', '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', 'scripts/validate-business-launch.mjs', '--require-ready'], {stdio:'inherit'});
}
const preventIndexing = releaseMode === 'qa' || (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_LOCAL_BUSINESS_PREVIEW === '1') || (process.env.VERCEL === '1' && process.env.VERCEL_ENV !== 'production');

const nextConfig: NextConfig = {
  // Keep LAN development access narrow. Update this value if DHCP changes the
  // workstation address; never use a wildcard here.
  experimental: { serverActions: { bodySizeLimit: '5mb' } },
  allowedDevOrigins: ['192.168.1.13'],
  async redirects() {
    return [
      {
        source: '/tools/school-admission-age-calculator',
        destination:
          '/tools/age-calculator/school-admission-age-calculator',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          ...(preventIndexing ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }] : []),
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;

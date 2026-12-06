import { hasCompleteLaunchEvidence } from './businessLaunchEvidence.ts';

// Existing development preview is deliberately ignored by production builds.
export const localBusinessPreviewEnabled = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_LOCAL_BUSINESS_PREVIEW === '1';
// QA uses a real optimized production build, but is local-only and never indexable.
export const localBusinessQaEnabled = process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_BUSINESS_RELEASE_MODE === 'qa';
// next.config.ts also validates every actual publication candidate before a launch build.
export const businessLaunchEnabled = process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_BUSINESS_RELEASE_MODE === 'launch' && hasCompleteLaunchEvidence();
export const businessToolsEnabled = localBusinessPreviewEnabled || localBusinessQaEnabled || businessLaunchEnabled;
export const businessUnpublishedPreviewEnabled = businessToolsEnabled && !businessLaunchEnabled;

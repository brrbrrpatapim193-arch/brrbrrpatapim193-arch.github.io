import { buildAdsConfig, isAdEligible } from './ads-core.mjs';

/**
 * Runtime advertising configuration.
 *
 * Ads are disabled by default. Set these build-time environment variables to
 * enable AdSense after your site has been approved:
 *
 *   VITE_ADS_ENABLED=true
 *   VITE_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
 *   VITE_ADSENSE_SLOT_GUIDE_FOOTER=1234567890
 *   VITE_ADS_ELIGIBLE_PAGES=guide
 *   VITE_ADS_DEBUG=false
 */
export const adsConfig = buildAdsConfig(import.meta.env as Record<string, string | undefined>);

export { isAdEligible };

export type AdsConfig = typeof adsConfig;

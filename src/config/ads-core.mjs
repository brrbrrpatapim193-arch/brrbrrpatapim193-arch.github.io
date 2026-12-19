/**
 * Pure advertising configuration helpers shared by the static generator (Node)
 * and the browser ad component. No publisher IDs or slot IDs are invented here.
 */
export const DEFAULT_AD_ELIGIBLE_PAGES = ['guide'];

/** AdSense publisher IDs look like ca-pub-1234567890123456. */
export function isValidPublisherId(client) {
  return typeof client === 'string' && /^ca-pub-\d{16}$/.test(client.trim());
}

/** Ad slot IDs are numeric strings. */
export function normalizeSlotId(slot) {
  if (typeof slot !== 'string' && typeof slot !== 'number') return '';
  const value = String(slot).trim();
  return /^\d{6,20}$/.test(value) ? value : '';
}

/** The pub- portion of a publisher ID, as used in ads.txt. */
export function publisherIdForAdsTxt(client) {
  if (!isValidPublisherId(client)) return '';
  return client.trim().replace(/^ca-/, '');
}

export function parseEligiblePages(raw) {
  if (typeof raw !== 'string' || raw.trim() === '') return [...DEFAULT_AD_ELIGIBLE_PAGES];
  const pages = raw
    .split(',')
    .map((page) => page.trim().toLowerCase())
    .filter(Boolean);
  return pages.length > 0 ? Array.from(new Set(pages)) : [...DEFAULT_AD_ELIGIBLE_PAGES];
}

/**
 * Build the runtime ad configuration from environment variables.
 * Ads are disabled unless VITE_ADS_ENABLED is exactly "true".
 * @param {Record<string, string | undefined>} env
 */
export function buildAdsConfig(env = {}) {
  const enabled = String(env.VITE_ADS_ENABLED || '').trim().toLowerCase() === 'true';
  const client = String(env.VITE_ADSENSE_CLIENT || '').trim();
  const debug = String(env.VITE_ADS_DEBUG || '').trim().toLowerCase() === 'true';
  const eligiblePages = parseEligiblePages(env.VITE_ADS_ELIGIBLE_PAGES);
  const slots = {
    'guide-footer': normalizeSlotId(env.VITE_ADSENSE_SLOT_GUIDE_FOOTER),
  };
  return { enabled, client, debug, eligiblePages, slots };
}

/**
 * Whether a page may request a live ad. Requires ads enabled, a valid
 * publisher ID, and explicit page eligibility.
 * @param {{enabled: boolean, client: string, eligiblePages: string[]}} config
 * @param {string} pageId
 */
export function isAdEligible(config, pageId) {
  return Boolean(
    config &&
      config.enabled &&
      isValidPublisherId(config.client) &&
      Array.isArray(config.eligiblePages) &&
      config.eligiblePages.includes(pageId),
  );
}

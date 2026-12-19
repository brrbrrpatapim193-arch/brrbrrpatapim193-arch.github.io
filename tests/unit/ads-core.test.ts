import { describe, expect, it } from 'vitest';
import {
  buildAdsConfig,
  DEFAULT_AD_ELIGIBLE_PAGES,
  isAdEligible,
  isValidPublisherId,
  normalizeSlotId,
  parseEligiblePages,
  publisherIdForAdsTxt,
} from '../../src/config/ads-core.mjs';

// These values are test fixtures only, never real publisher IDs.
const TEST_CLIENT = 'ca-pub-1234567890123456';

describe('ads-core configuration', () => {
  it('is disabled by default and never invents IDs', () => {
    const config = buildAdsConfig({});
    expect(config.enabled).toBe(false);
    expect(config.client).toBe('');
    expect(config.slots['guide-footer']).toBe('');
    expect(config.eligiblePages).toEqual(['guide']);
    expect(isAdEligible(config, 'guide')).toBe(false);
  });

  it('validates publisher IDs', () => {
    expect(isValidPublisherId(TEST_CLIENT)).toBe(true);
    expect(isValidPublisherId('ca-pub-123')).toBe(false);
    expect(isValidPublisherId('pub-1234567890123456')).toBe(false);
    expect(isValidPublisherId('')).toBe(false);
    expect(isValidPublisherId(undefined)).toBe(false);
  });

  it('normalizes numeric slot IDs', () => {
    expect(normalizeSlotId('1234567890')).toBe('1234567890');
    expect(normalizeSlotId(1234567890)).toBe('1234567890');
    expect(normalizeSlotId('12ab')).toBe('');
    expect(normalizeSlotId('123')).toBe('');
    expect(normalizeSlotId(undefined)).toBe('');
  });

  it('parses eligible pages with a safe default', () => {
    expect(DEFAULT_AD_ELIGIBLE_PAGES).toEqual(['guide']);
    expect(parseEligiblePages('')).toEqual(['guide']);
    expect(parseEligiblePages(' Guide , about,guide ')).toEqual(['guide', 'about']);
  });

  it('only enables ads with explicit flag, valid publisher ID, and eligible page', () => {
    const config = buildAdsConfig({
      VITE_ADS_ENABLED: 'true',
      VITE_ADSENSE_CLIENT: TEST_CLIENT,
      VITE_ADSENSE_SLOT_GUIDE_FOOTER: '1234567890',
    });
    expect(config.enabled).toBe(true);
    expect(config.slots['guide-footer']).toBe('1234567890');
    expect(isAdEligible(config, 'guide')).toBe(true);
    expect(isAdEligible(config, 'guides')).toBe(false);
    expect(isAdEligible(config, 'converter')).toBe(false);
    expect(isAdEligible(config, 'home')).toBe(false);
    expect(isAdEligible(config, 'about')).toBe(false);
  });

  it('does not enable ads with an invalid publisher ID or disabled flag', () => {
    const badId = buildAdsConfig({
      VITE_ADS_ENABLED: 'true',
      VITE_ADSENSE_CLIENT: 'ca-pub-not-a-number',
      VITE_ADSENSE_SLOT_GUIDE_FOOTER: '1234567890',
    });
    expect(badId.enabled).toBe(true);
    expect(isAdEligible(badId, 'guide')).toBe(false);

    const off = buildAdsConfig({
      VITE_ADS_ENABLED: 'false',
      VITE_ADSENSE_CLIENT: TEST_CLIENT,
      VITE_ADSENSE_SLOT_GUIDE_FOOTER: '1234567890',
    });
    expect(isAdEligible(off, 'guide')).toBe(false);
  });

  it('builds the pub- token used by ads.txt', () => {
    expect(publisherIdForAdsTxt(TEST_CLIENT)).toBe('pub-1234567890123456');
    expect(publisherIdForAdsTxt('invalid')).toBe('');
  });
});

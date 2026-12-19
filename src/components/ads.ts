import { adsConfig, isAdEligible } from '../config/ads';
import { isValidPublisherId, normalizeSlotId } from '../config/ads-core.mjs';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const ADSENSE_SCRIPT_SELECTOR = 'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]';

function ensureAdSenseScript(client: string): void {
  if (document.querySelector(ADSENSE_SCRIPT_SELECTOR)) return;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
}

function renderPlaceholder(container: HTMLElement, slotKey: string, reason: string): void {
  container.hidden = false;
  container.classList.add('ad-slot--placeholder');
  container.innerHTML = `
    <div class="ad-placeholder" role="note">
      <span class="ad-label">Advertisement placeholder</span>
      <strong>Guide ad slot: ${slotKey}</strong>
      <p>${reason} No ad is shown on converter pages or next to file controls.</p>
    </div>`;
}

function renderLiveAd(container: HTMLElement, client: string, slotId: string): void {
  container.hidden = false;
  container.classList.add('ad-slot--live');
  container.innerHTML = `
    <div class="ad-label">Advertisement</div>
    <ins class="adsbygoogle"
      style="display:block"
      data-ad-client="${client}"
      data-ad-slot="${slotId}"
      data-ad-format="auto"
      data-full-width-responsive="true"></ins>`;
  ensureAdSenseScript(client);
  try {
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  } catch (error) {
    console.warn('[FileFlow] AdSense could not be initialised on this page.', error);
  }
}

/**
 * Reusable advertising component. Ads are off by default and are only
 * requested on pages listed in VITE_ADS_ELIGIBLE_PAGES.
 */
export function mountAdSlots(root: ParentNode = document): void {
  const slots = Array.from(root.querySelectorAll<HTMLElement>('[data-ad-slot]'));
  if (slots.length === 0) return;

  const pageId = document.body.dataset.page || '';
  const eligible = isAdEligible(adsConfig, pageId);
  const showPlaceholders = adsConfig.debug || import.meta.env.DEV;

  for (const container of slots) {
    const slotKey = container.dataset.adSlot || '';
    const slotId = normalizeSlotId(adsConfig.slots[slotKey as keyof typeof adsConfig.slots]);
    const live = eligible && isValidPublisherId(adsConfig.client) && Boolean(slotId);

    if (live) {
      renderLiveAd(container, adsConfig.client, slotId);
      continue;
    }

    if (showPlaceholders) {
      let reason = 'Ads are disabled.';
      if (adsConfig.enabled && !isValidPublisherId(adsConfig.client)) {
        reason = 'Ads are enabled, but VITE_ADSENSE_CLIENT is missing or not a valid ca-pub ID.';
      } else if (adsConfig.enabled && !eligible) {
        reason = 'This page is not in VITE_ADS_ELIGIBLE_PAGES.';
      } else if (adsConfig.enabled && !slotId) {
        reason = 'This slot has no numeric AdSense slot ID configured.';
      } else {
        reason = 'Set VITE_ADS_ENABLED=true and add your AdSense publisher and slot IDs to show a real ad here.';
      }
      renderPlaceholder(container, slotKey, reason);
      continue;
    }

    const region = container.closest('.ad-region');
    container.remove();
    if (region && region.children.length === 0) region.remove();
  }
}

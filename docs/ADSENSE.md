# Google AdSense setup for FileFlow Tools

FileFlow Tools is prepared for Google AdSense, but **advertising is disabled by default**. The repository contains no real publisher ID, no real ad slot ID, no fake ads, and no promise that an application will be approved or earn revenue.

The integration has been built and tested with placeholder test values only. Replace them with your own values after your site has been reviewed and approved.

## How the advertising component works

| File | Purpose |
| --- | --- |
| `src/config/ads-core.mjs` | Pure configuration helpers shared by Node and the browser: validates publisher IDs (`ca-pub-` + 16 digits), normalizes numeric slot IDs, parses eligible pages, and builds the config from environment variables. |
| `src/config/ads.ts` | Reads the `VITE_ADS_*` build variables and exposes the runtime config. |
| `src/components/ads.ts` | Reusable ad component. It finds `[data-ad-slot]` containers, checks page eligibility and IDs, then either renders a live `<ins class="adsbygoogle">`, a clearly marked development placeholder, or removes the container entirely. |
| `src/pages/guides.mjs` | Only guide article pages include an ad container: `<div class="ad-region"><div data-ad-slot="guide-footer" hidden></div></div>`, placed after the article body and before the tool call-to-action and related guides. |
| `scripts/generate-pages.mjs` | Adds the AdSense account meta tag and official script to the head of content pages (homepage, converter pages, guides index, guide articles) when ads are enabled with a valid publisher ID, and writes `public/ads.txt` when a valid publisher ID is configured. |
| `scripts/verify-dist.mjs` | Fails the build if the AdSense loader is missing from content pages while ads are enabled, appears while ads are disabled or on utility pages (About, Contact, legal, licenses, 404), or if ad slot containers appear on non-eligible pages. |

### Default placement and page eligibility

- **AdSense loader (script + account meta tag):** runs on content pages only — the homepage, the five converter pages, the guides index, and the six guide articles. It is never emitted on About, Contact, Privacy Policy, Terms, Licenses, or 404. This is what AdSense checks for site verification and what Google Auto ads use to place ads on content pages.
- **Ad unit containers (manual placements):** eligible on `guide` pages only by default — the six long-form guide articles — because they contain original informational content. No ad unit container exists on the homepage, converter pages, guides index, About, Contact, Privacy Policy, Terms, Licenses, or 404.
- Manual ad units are never placed next to file selection, conversion, progress, or download controls.
- To allow another page type for manual ad units, add its `pageId` (set in the page definition) to `VITE_ADS_ELIGIBLE_PAGES` and add a `[data-ad-slot]` container to that template. Review the layout so ads stay separate from interactive controls.

## Configuration variables

Set these as environment variables for local builds or as **Repository Variables** in GitHub (`Settings → Secrets and variables → Actions → Variables`). All are build-time values; never put secrets in `VITE_` variables.

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_ADS_ENABLED` | `false` | Must be exactly `true` to request live ads. |
| `VITE_ADSENSE_CLIENT` | empty | Your publisher ID, for example `ca-pub-1234567890123456`. |
| `VITE_ADSENSE_SLOT_GUIDE_FOOTER` | empty | Numeric ad slot ID for the guide footer unit. |
| `VITE_ADS_ELIGIBLE_PAGES` | `guide` | Comma-separated `pageId` values allowed to show ads. |
| `VITE_ADS_DEBUG` | `false` | When `true`, shows clearly marked placeholders even when ads are disabled. `npm run dev` also shows placeholders in development. |

When ads are disabled, the production build removes the ad containers from the DOM and loads no Google scripts. When `VITE_ADS_DEBUG=true` is built, guide pages show a dashed box labelled **Advertisement placeholder** explaining that ads are disabled; converter pages still show nothing.

## Adding the official AdSense code

The component loads the official AdSense script dynamically when a live slot renders:

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>
```

and renders:

```html
<ins class="adsbygoogle"
     style="display:block"
     data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
     data-ad-slot="1234567890"
     data-ad-format="auto"
     data-full-width-responsive="true"></ins>
```

followed by `(adsbygoogle = window.adsbygoogle || []).push({})`.

The static generator adds the same official script and a `<meta name="google-adsense-account">` tag to the `<head>` of content pages — the homepage, the five converter pages, the guides index, and the guide articles — whenever ads are enabled with a valid publisher ID. It is not emitted on About, Contact, Privacy Policy, Terms, Licenses, or 404 pages. A slot ID is only needed to render live manual ad units; without one, the script still loads for verification and Auto ads, and guide ad containers are removed from the page. Do **not** paste a second copy of the AdSense script into the templates; that would load it twice.

The loader is emitted once per content page by `adsenseHead()` in `src/pages/templates.mjs`; `ensureAdSenseScript()` in `src/components/ads.ts` detects the existing tag and does not add a duplicate. Keep the script off utility pages (About, Contact, legal, licenses, 404) so ads never load there.

## ads.txt

AdSense requires `ads.txt` at the **root of your domain**, for example:

```text
https://your-domain.com/ads.txt
```

with one line:

```text
google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
```

`pub-XXXXXXXXXXXXXXXX` is your publisher ID without the `ca-` prefix. A commented example lives at `public/ads.txt.example`.

When `VITE_ADS_ENABLED=true` and `VITE_ADSENSE_CLIENT` is a valid `ca-pub-` ID, `scripts/generate-pages.mjs` writes `public/ads.txt`, which is copied to `dist/ads.txt`. When ads are disabled, it removes any stale `public/ads.txt`. `scripts/verify-dist.mjs` checks that the file matches the configured publisher ID.

### Important for GitHub Pages project sites

A project site is served from `https://<username>.github.io/<repository>/`. A file deployed there appears at `/<repository>/ads.txt`, **not** at `https://<username>.github.io/ads.txt`. AdSense looks at the domain root, so for project sites you must either:

1. **Use a custom domain (recommended):** connect `your-domain.com` to GitHub Pages, build with `BASE_PATH=/` and `SITE_URL=https://your-domain.com`, and the generated `ads.txt` lands at `https://your-domain.com/ads.txt`.
2. **Host `ads.txt` at the user-site root:** if you also control the `https://<username>.github.io` user site repository, place the same `ads.txt` at its root so it is served from `https://<username>.github.io/ads.txt`.

## Connecting a custom domain

1. In your DNS provider, point the domain at GitHub Pages:
   - Apex/root domain: `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`.
   - `www` subdomain: `CNAME` record to `<username>.github.io`.
2. In the repository, open **Settings → Pages → Custom domain**, enter the domain, and save. GitHub creates the `CNAME` entry for the Pages deployment.
3. Wait for DNS checks, then enable **Enforce HTTPS**.
4. Set the repository variables `SITE_URL=https://your-domain.com` and `BASE_PATH=/`, then re-run the **Deploy to GitHub Pages** workflow. Canonical URLs, Open Graph URLs, `robots.txt`, `sitemap.xml`, and `ads.txt` will now use the custom domain root.
5. Update `CONTACT_EMAIL`, `EFFECTIVE_DATE`, and the legal pages (privacy policy, terms) with your real details.
6. In AdSense, add and verify `https://your-domain.com` as your site.

## Completing AdSense site review

AdSense approval is decided by Google, not by this code. Before applying:

- Deploy the production build with your real domain, contact email, and legal details filled in.
- Confirm the site loads over HTTPS with no broken internal links. `npm run verify:dist` and the Playwright tests help catch broken links and missing assets.
- Review the original content: six full guides, detailed converter explanations, worked examples, FAQs, About, Contact, Privacy Policy, Terms, and Licenses.
- Keep the site navigation and all five converters working. Do not add fake download buttons, misleading controls, or artificial delays.
- Make sure the Privacy Policy matches what is actually enabled. It already describes local processing, hosting logs, disabled-by-default ads, and no analytics, but you must fill in the owner details and update it if you enable ads or add services.
- Manual ad unit containers stay limited to the guide footer slot by default; never place manual ad units next to file selection, conversion, progress, or download controls. The AdSense loader itself runs on content pages (homepage, converter pages, guides index, guide articles) for site verification and Auto ads, and never on About, Contact, legal, licenses, or 404 pages.
- Submit your site in AdSense, add the verification snippet if AdSense asks for one (the publisher ID variable covers the official script), and wait for review. No revenue or approval is guaranteed.

## Consent messages and certified CMPs

If you receive visitors from the European Economic Area, the United Kingdom, or Switzerland, Google requires a **Google-certified consent management platform (CMP)** to collect consent for cookies and personalized advertising. Google's own consent message in AdSense (**Privacy & messaging → GDPR message**, and equivalent requirements for UK/Swiss traffic) is a supported option; other Google-certified CMPs can also be used.

Before enabling ads for those regions:

1. Configure your chosen Google-certified CMP and publish the consent message for your domain.
2. Make sure the CMP runs before or together with the AdSense script so ad cookies and personalized ads follow the visitor's choices. If your CMP requires blocking AdSense until consent is recorded, integrate the CMP first and delay loading the script in `src/components/ads.ts` and `src/pages/templates.mjs` until consent is granted. Google's own AdSense consent message works with the standard AdSense script.
3. Update the Privacy Policy (Section 5) with your publisher ID, the pages that show ads, your CMP provider, and any additional ad partners.
4. Add a cookie/consent banner if required for any analytics or other non-essential scripts you add later. None are included by default.

Do not enable ads while leaving the privacy policy or consent setup out of date.

## Local verification with placeholder test values

These commands use fake test IDs to confirm the wiring. Do not deploy a build made with test IDs.

```powershell
# 1. Development placeholder on guide pages (no ads loaded)
$env:VITE_ADS_DEBUG = "true"
npm run build
npm run preview
# Open /fileflow-tools/guides/how-to-convert-mp4-to-mp3/ -> dashed placeholder box

# 2. Enabled configuration with test values
$env:VITE_ADS_DEBUG = "false"
$env:VITE_ADS_ENABLED = "true"
$env:VITE_ADSENSE_CLIENT = "ca-pub-1234567890123456"
$env:VITE_ADSENSE_SLOT_GUIDE_FOOTER = "1234567890"
npm run build
npm run verify:dist
Get-Content dist/ads.txt
# google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0
```

In the enabled test build, guide articles contain the AdSense account meta tag, the official script, and a live `.ad-slot--live ins.adsbygoogle` element; the guides index and converter pages contain none. Rebuild without those variables before committing or deploying.

## Before you enable ads — checklist

- [ ] AdSense application approved and publisher ID available.
- [ ] `VITE_ADS_ENABLED=true` and `VITE_ADSENSE_CLIENT` set as repository variables (the loader on the homepage and guide articles plus root `ads.txt` is enough for site verification).
- [ ] Guide footer slot ID created in AdSense and `VITE_ADSENSE_SLOT_GUIDE_FOOTER` set to show live ad units.
- [ ] Custom domain connected (or `ads.txt` hosted at the domain root separately).
- [ ] `SITE_URL` and `BASE_PATH` updated for the production domain.
- [ ] Google-certified CMP / consent message configured for EEA, UK, and Swiss visitors.
- [ ] Privacy Policy Section 5 updated with publisher ID, eligible pages, and CMP details.
- [ ] `npm run build && npm run verify:dist` passes, and guide pages show real ad units without errors.

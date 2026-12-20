import { GUIDES } from '../data/guides.mjs';
import { TOOLS } from '../data/tools.mjs';
import { icon } from '../site/icons.mjs';
import { breadcrumbJsonLd, renderBreadcrumbs } from './templates.mjs';

function infoHeader({ eyebrow, title, lead }) {
  return `<header class="info-header">
      <span class="eyebrow">${eyebrow}</span>
      <h1>${title}</h1>
      <p class="lead">${lead}</p>
    </header>`;
}

function buildAbout(ctx) {
  const body = `
<section class="page-shell">
  <div class="container container--narrow">
    ${renderBreadcrumbs([{ name: 'Home', path: '' }, { name: 'About' }], ctx)}
    ${infoHeader({
      eyebrow: `${icon('heart', 'icon icon--sm')} About FileFlow Tools`,
      title: 'About FileFlow Tools',
      lead: "FileFlow Tools is a small collection of free file converters built around one idea: everyday conversion jobs shouldn't require an account, a software install, or handing your files to a stranger's server.",
    })}
    <div class="info-panel prose">
      <h2>Why FileFlow Tools exists</h2>
      <p>Most people need a file converter a few times a month: pulling audio from a recorded talk, copying text out of a PDF, shrinking a photo for a website, or turning notes into a printable PDF. Those jobs should take seconds, not a sign-up flow, an upload queue, or a maze of misleading download buttons.</p>
      <p>FileFlow Tools keeps the interface deliberately small. Each page has one job, clear settings, honest progress, and a single obvious download button. There are no fake download buttons, no forced waiting timers, and no controls that pretend to do something they don't.</p>

      <h2>How browser-based conversion works</h2>
      <p>Every converter runs inside your browser tab. The page downloads the tool's code from this website, and then your own device does the processing:</p>
      <ul>
        <li><strong>MP4 to MP3 and WAV to MP3</strong> use FFmpeg.wasm, a WebAssembly build of FFmpeg with the LAME MP3 encoder. The engine is loaded only when you start a conversion, and only on those two pages.</li>
        <li><strong>PDF to Text</strong> uses Mozilla PDF.js to read text objects and positions from each page, then rebuilds lines in your browser.</li>
        <li><strong>TXT to PDF</strong> uses pdf-lib inside a Web Worker to wrap, paginate, and draw your text onto PDF pages.</li>
        <li><strong>Image to WebP</strong> uses the browser's Canvas or OffscreenCanvas encoder in a background worker, with a main-thread fallback when needed.</li>
      </ul>
      <p>There is no permanent server, no database, no account system, and no paid conversion API. Selected files, filenames, extracted text, and converted output are never transmitted to us. The only requests to this site are for the static page, scripts, styles, and converter engine files.</p>

      <h2>What we optimize for</h2>
      <ul>
        <li><strong>Privacy:</strong> local processing by default, system fonts, self-hosted libraries, and no analytics or advertising scripts unless the site owner explicitly enables ads on guide articles.</li>
        <li><strong>Clarity:</strong> descriptive labels, accessible controls, real error messages, and documentation of what each tool can and cannot do.</li>
        <li><strong>Fast first load:</strong> heavy engines such as FFmpeg.wasm and PDF.js are loaded only on the pages that need them.</li>
        <li><strong>Responsive design:</strong> layouts that work on phones, tablets, and desktops, with a light and dark theme.</li>
      </ul>

      <h2>Honest limitations</h2>
      <p>Running conversions in the browser has real trade-offs, and we would rather state them than hide them:</p>
      <ul>
        <li>Conversion speed depends on your device and file size. There is no fixed server-side file limit, but browser memory is finite, and large audio or video files can be slow or fail on low-memory devices.</li>
        <li>PDF to Text extracts selectable text only. Scanned PDFs are images and need OCR, which is not part of the initial release. Password-protected PDFs must be unlocked first.</li>
        <li>TXT to PDF uses the standard Helvetica font, so it supports English and most Western European languages, not every writing system.</li>
        <li>Image to WebP requires a browser that can encode WebP through canvas, and it keeps the original pixel dimensions.</li>
      </ul>

      <h2>Technology and licenses</h2>
      <p>FileFlow Tools is built with open-source software: FFmpeg.wasm, Mozilla PDF.js, pdf-lib, and Vite. Versions, license texts, and deployment obligations — including the GPL terms that apply to the FFmpeg core — are listed on the <a href="{{base}}licenses/">third-party licenses page</a>.</p>

      <h2>Get in touch</h2>
      <p>Found a bug, have a suggestion for a converter, or spotted an error in a guide? <a href="{{base}}contact/">Contact FileFlow Tools</a> or email <a href="{{contactEmailHref}}">{{contactEmail}}</a>.</p>
    </div>
  </div>
</section>`;

  return {
    file: 'about/index.html',
    path: 'about/',
    pageId: 'about',
    entry: 'info',
    title: 'About FileFlow Tools – Private Browser-Based File Conversion',
    description:
      'Learn why FileFlow Tools exists, how browser-based conversion with FFmpeg.wasm, PDF.js, pdf-lib, and Canvas works, and what limitations come with local processing.',
    body,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: 'About FileFlow Tools',
        url: ctx.canonical('about/'),
        description:
          'FileFlow Tools provides free file converters that run locally in the browser without uploads, accounts, or server-side processing.',
        isPartOf: { '@type': 'WebSite', name: 'FileFlow Tools', url: ctx.canonical('') },
      },
      breadcrumbJsonLd(
        [
          { name: 'Home', path: '' },
          { name: 'About', path: 'about/' },
        ],
        ctx,
      ),
    ],
  };
}

function buildContact(ctx) {
  const isPlaceholder = /\.example$/i.test(ctx.contactEmail) || ctx.contactEmail === 'contact@example.com';
  const body = `
<section class="page-shell">
  <div class="container container--narrow">
    ${renderBreadcrumbs([{ name: 'Home', path: '' }, { name: 'Contact' }], ctx)}
    ${infoHeader({
      eyebrow: `${icon('mail', 'icon icon--sm')} Contact`,
      title: 'Contact FileFlow Tools',
      lead: 'Questions, bug reports, and converter suggestions are welcome. Email is the only contact channel — there is no contact form because a static site cannot receive form submissions.',
    })}
    <div class="contact-card">
      <span class="icon-tile accent-blue">${icon('mail')}</span>
      <h2>Send an email</h2>
      <p>The fastest way to reach us is by email. Messages are usually read within a few days, though this is an independent project and replies are not guaranteed.</p>
      <a class="contact-email" href="{{contactEmailHref}}">${icon('mail', 'icon icon--sm')} {{contactEmail}}</a>
      <div>
        <a class="btn btn-primary btn-lg" href="{{contactEmailHref}}">${icon('mail', 'icon icon--sm')} Email FileFlow Tools</a>
      </div>
      <div class="contact-tips">
        <p><strong>For a bug report, please include:</strong></p>
        <p>• The converter name and what you were trying to do.<br>• Your browser, device, and operating system.<br>• The exact error message you saw and whether it happens again.<br>• For conversion problems, the file type and approximate size — not the file itself.</p>
        <p><strong>Please don't send:</strong> passwords, confidential documents, or large attachments. We cannot accept files by email and will never ask for your PDF password.</p>
      </div>
    </div>
    ${
      isPlaceholder
        ? `<div class="notice notice-warning owner-note"><strong>Site owner:</strong> this is a placeholder address. Set <code>CONTACT_EMAIL</code> before publishing so visitors can reach you.</div>`
        : ''
    }
    <div class="info-panel info-panel--spaced prose">
      <h2>Faster answers</h2>
      <p>Many common questions are answered on the converter pages and in the <a href="{{base}}guides/">FileFlow Guides</a>. If a PDF returns no text, read <a href="{{base}}guides/why-some-pdfs-have-no-selectable-text/">why some PDFs have no selectable text</a>. If an audio conversion stops, the converter pages explain memory limits, supported formats, and bitrate choices.</p>
      <p>For privacy questions, see the <a href="{{base}}privacy-policy/">Privacy Policy</a>. For rules about using the site, see the <a href="{{base}}terms/">Terms of Use</a>.</p>
    </div>
  </div>
</section>`;

  return {
    file: 'contact/index.html',
    path: 'contact/',
    pageId: 'contact',
    entry: 'info',
    title: 'Contact FileFlow Tools – Questions, Feedback & Bug Reports',
    description:
      'Contact FileFlow Tools by email with questions, bug reports, or converter suggestions. No contact form — just a direct, configurable email address.',
    body,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Contact FileFlow Tools',
        url: ctx.canonical('contact/'),
        description: 'Email contact information for FileFlow Tools questions, feedback, and bug reports.',
        isPartOf: { '@type': 'WebSite', name: 'FileFlow Tools', url: ctx.canonical('') },
      },
      breadcrumbJsonLd(
        [
          { name: 'Home', path: '' },
          { name: 'Contact', path: 'contact/' },
        ],
        ctx,
      ),
    ],
  };
}

function buildPrivacy(ctx) {
  const body = `
<section class="page-shell">
  <div class="container container--narrow">
    ${renderBreadcrumbs([{ name: 'Home', path: '' }, { name: 'Privacy Policy' }], ctx)}
    ${infoHeader({
      eyebrow: `${icon('shield-check', 'icon icon--sm')} Legal`,
      title: 'Privacy Policy',
      lead: `How FileFlow Tools handles your files and what limited data is involved in hosting, optional analytics, and advertising. Last updated: {{effectiveDate}}.`,
    })}
    <div class="info-panel prose">
      <div class="callout callout--owner">
        <p><strong>Site owner — complete before publishing.</strong> This policy describes the site as shipped: local processing, GitHub Pages static hosting, no analytics, and advertising disabled by default. Before publishing, fill in or confirm:</p>
        <ul>
          <li>Your legal name or company name, contact email, and postal address if required in your jurisdiction.</li>
          <li>The production domain, effective date, and hosting provider if you deploy somewhere other than GitHub Pages.</li>
          <li>If you enable Google AdSense: your publisher ID, the pages that show ads, the consent management platform you configure, and any additional ad partners. Update Section 5 before turning ads on.</li>
          <li>If you add analytics, embeds, or other third-party scripts: add a section describing the provider, data collected, cookies or identifiers, retention, and consent. Do not add them without updating this policy.</li>
        </ul>
      </div>

      <h2>1. Overview</h2>
      <p>FileFlow Tools ("FileFlow Tools", "we", "us", or "this site") is a static website that provides free file conversion utilities. This policy explains what happens to your files and what information is processed when you visit the site. We designed the site so that the most sensitive data — your documents, recordings, images, and extracted text — never reaches us.</p>

      <h2>2. Your files and converted output</h2>
      <p>All conversions happen locally in your browser. When you choose a file, its contents are read into your browser's memory and processed by JavaScript, WebAssembly, or Canvas running on your device.</p>
      <ul>
        <li>Your files, filenames, extracted text, audio, and images are <strong>not uploaded</strong> to FileFlow Tools or any third party by our code.</li>
        <li>There is no server-side conversion, no database, and no account system. We cannot access, retrieve, or delete files you process because we never receive them.</li>
        <li>Converted results exist only in your browser's memory and as downloads saved by you. Temporary preview URLs are released when you clear the file, convert again, or leave the page.</li>
        <li>To perform a conversion, your browser downloads static engine files from this website, such as the FFmpeg.wasm core, PDF.js worker, pdf-lib worker, and image worker. Those requests do not include your file contents or filenames.</li>
      </ul>

      <h2>3. Information we collect</h2>
      <p>We do not operate a backend, database, or analytics service. We do not ask for your name, email address, or other personal details to use any converter. We do not set tracking cookies or advertising identifiers.</p>
      <p>The only information stored on your device by FileFlow Tools is a theme preference: the key <code>ff-theme</code> in your browser's local storage, containing either "light" or "dark". It is used to remember your appearance choice and is never transmitted to us. You can remove it by clearing site data in your browser.</p>

      <h2>4. Hosting and server logs</h2>
      <p>This site is designed to be hosted as a static website on GitHub Pages (or a comparable static host). Like most hosting providers, GitHub may automatically process technical information when serving pages, such as IP address, browser user agent, requested URL, referring page, and timestamps, for security, reliability, and abuse prevention. That processing is governed by the hosting provider's own privacy policy, not by FileFlow Tools. We do not receive or combine those logs to identify individual visitors.</p>
      <p>If the site owner deploys on a different host or adds a custom domain with extra services (for example, a CDN with analytics), this section must be updated to name that provider.</p>

      <h2>5. Advertising (disabled by default)</h2>
      <p>Advertising is <strong>disabled by default</strong>. While disabled, no advertising script is loaded and no ad cookies are set by this site.</p>
      <p>If the site owner later enables Google AdSense after approval, ads may appear only on eligible guide articles that contain original informational content. Ads are never placed next to file selection, conversion, or download controls. When ads are enabled:</p>
      <ul>
        <li>Google and its advertising partners may use cookies, local storage, device identifiers, and IP addresses to deliver, measure, and — where you consent — personalize ads.</li>
        <li>Google's use of advertising data is described in Google's Privacy &amp; Terms at <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">policies.google.com/technologies/partner-sites</a> and <a href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">policies.google.com/privacy</a>.</li>
        <li>For visitors in the European Economic Area, the United Kingdom, and Switzerland, the site owner must use a Google-certified consent management platform (CMP) to request consent for cookies and personalized advertising, and must respect the choices recorded there.</li>
        <li>You can manage personalized advertising through Google's Ads Settings at <a href="https://adssettings.google.com/" rel="noopener noreferrer" target="_blank">adssettings.google.com</a> or opt out of participating vendors through <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer" target="_blank">aboutads.info/choices</a>.</li>
      </ul>
      <p>Before enabling ads, the site owner must update this section with the actual publisher ID, ad pages, and consent platform used. FileFlow Tools makes no promise that an AdSense application will be approved or that advertising will generate revenue.</p>

      <h2>6. Analytics (none by default)</h2>
      <p>FileFlow Tools does not include analytics, session recording, heatmaps, or tracking pixels by default. If the site owner later adds privacy-friendly or conventional analytics, this policy must be updated before those tools go live to describe the provider, the data collected, retention periods, and how visitors can opt out or consent where required.</p>

      <h2>7. Third-party links and services</h2>
      <p>The site uses system fonts and self-hosted open-source libraries; it does not load fonts, icons, or conversion engines from third-party CDNs. Guides and legal pages may link to external websites, such as open-source project pages or Google's privacy pages. Those sites have their own privacy practices, and we are not responsible for their content or policies. The <a href="{{base}}licenses/">licenses page</a> lists the open-source components used.</p>

      <h2>8. Children's privacy</h2>
      <p>FileFlow Tools is a general-audience utility and is not directed to children. We do not knowingly collect personal information from anyone, including children. Because we do not operate accounts or a backend, we hold no personal profiles to delete. If you believe a child has sent personal information by email, contact us and we will delete the message.</p>

      <h2>9. Your rights and choices</h2>
      <p>Depending on where you live, you may have rights under laws such as the GDPR or CCPA/CPRA, including rights to access, correct, delete, or restrict processing of personal data, and to object to certain uses. We do not sell personal information and do not maintain personal data profiles. You can clear the local theme preference through your browser settings, and you can manage advertising choices through the consent banner (when ads are enabled) or the links in Section 5. To make a privacy request, contact us using the details below; we may need to ask for information to verify a request, though in most cases we will hold no personal data about you.</p>

      <h2>10. International visitors</h2>
      <p>The site is static and can be accessed worldwide. Hosting providers and, if enabled, advertising partners may process technical data in countries other than your own, including the United States, under their own safeguards. If you access the site from outside the country where it is hosted, those transfers are performed by the relevant hosting or advertising provider.</p>

      <h2>11. Changes to this policy</h2>
      <p>We may update this policy when the site changes — for example, if advertising or analytics are enabled, a custom domain is connected, or a different host is used. The "Last updated" date at the top will change when we do. Continued use of the site after an update means the revised policy applies.</p>

      <h2>12. Contact</h2>
      <p>For privacy questions or requests, email <a href="{{contactEmailHref}}">{{contactEmail}}</a> or use the <a href="{{base}}contact/">contact page</a>. Please include enough detail for us to understand your request, but do not send passwords or sensitive documents.</p>
    </div>
  </div>
</section>`;

  return {
    file: 'privacy-policy/index.html',
    path: 'privacy-policy/',
    pageId: 'privacy',
    entry: 'info',
    title: 'Privacy Policy – FileFlow Tools',
    description:
      'How FileFlow Tools handles your files, what is processed locally, and what hosting, analytics, and advertising practices apply when ads are enabled.',
    body,
    jsonLd: [
      breadcrumbJsonLd(
        [
          { name: 'Home', path: '' },
          { name: 'Privacy Policy', path: 'privacy-policy/' },
        ],
        ctx,
      ),
    ],
  };
}

function buildTerms(ctx) {
  const body = `
<section class="page-shell">
  <div class="container container--narrow">
    ${renderBreadcrumbs([{ name: 'Home', path: '' }, { name: 'Terms of Use' }], ctx)}
    ${infoHeader({
      eyebrow: `${icon('file-text', 'icon icon--sm')} Legal`,
      title: 'Terms of Use',
      lead: `The rules for using FileFlow Tools, what the converters do, and the limits of a free browser-based service. Effective: {{effectiveDate}}.`,
    })}
    <div class="info-panel prose">
      <div class="callout callout--owner">
        <p><strong>Site owner — complete before publishing.</strong> This template describes the site as shipped. Before publishing, insert the legal entity or site owner name, contact email, effective date, and the governing-law jurisdiction and venue in Section 12. If you enable ads or add services, review these terms for consistency. This document is a general template, not legal advice.</p>
      </div>

      <h2>1. Acceptance of these terms</h2>
      <p>By accessing or using FileFlow Tools, you agree to these Terms of Use and to the <a href="{{base}}privacy-policy/">Privacy Policy</a>. If you do not agree, please do not use the site. If you use the site on behalf of an organization, you confirm that you have authority to accept these terms for it.</p>

      <h2>2. What FileFlow Tools provides</h2>
      <p>FileFlow Tools provides free, browser-based utilities for converting files, including MP4 to MP3, PDF to text, WAV to MP3, TXT to PDF, and image to WebP. The site is static: conversions run on your device, not on our servers. No account, subscription, or installation is required. Features, tools, and guides may be added, changed, or removed at any time without notice.</p>

      <h2>3. Acceptable use</h2>
      <p>You may use FileFlow Tools for personal, educational, and commercial file-conversion tasks, provided that you:</p>
      <ul>
        <li>Only process files you own or have permission to use, copy, and convert.</li>
        <li>Comply with all applicable laws, including copyright, privacy, and data-protection laws.</li>
        <li>Do not use the site to infringe intellectual-property rights, distribute malware, harass others, or process illegal content.</li>
        <li>Do not attempt to bypass DRM, paywalls, access controls, or password protection on files you are not authorized to access.</li>
        <li>Do not probe, overload, disrupt, or attack the site or its hosting, or use automated tools to scrape it in a way that degrades service for others.</li>
        <li>Do not misrepresent the site as your own or remove attribution notices from guides or open-source license files.</li>
      </ul>
      <p>We may block or restrict access where we reasonably believe these rules have been violated.</p>

      <h2>4. Your files and responsibilities</h2>
      <p>You keep all rights to the files you process. Because processing happens locally, we never receive, store, or claim ownership of your files or converted output. You are responsible for keeping backups of your originals and for checking every converted file before relying on it.</p>
      <p>Conversion can change or remove information. MP3 encoding is lossy, PDF text extraction does not preserve layout, TXT to PDF uses plain text with a limited character set, and WebP conversion drops metadata and re-encodes pixels. Always keep the original files and review results before deleting anything.</p>

      <h2>5. Supported functionality and limitations</h2>
      <p>The converters depend on your browser, device memory, processor speed, and available storage. We do not claim unlimited file sizes, instant conversion, or universal format support. In particular:</p>
      <ul>
        <li>Audio and video conversion runs in your browser and may be slow or fail on large files or low-memory devices.</li>
        <li>PDF to Text extracts selectable text only; it does not perform OCR and cannot open password-protected PDFs. Reading order and formatting may vary.</li>
        <li>TXT to PDF supports plain text, Western European languages covered by the built-in font, up to 2,000,000 characters and 2,000 pages, and TXT files up to 5 MB.</li>
        <li>Image to WebP accepts JPG and PNG images, keeps original dimensions, and requires browser support for WebP encoding.</li>
      </ul>
      <p>Detailed limitations are listed on each converter page and in the <a href="{{base}}guides/">guides</a>.</p>

      <h2>6. Intellectual property</h2>
      <p>The FileFlow Tools name, site design, interface, and original guide content are owned by the site owner and are protected by applicable law. You may link to any page and quote short excerpts of guides with clear attribution and a link back to the source. You may not republish large portions of the site's content, copy the design as your own product, or use the FileFlow Tools branding without permission. Open-source components remain under their respective licenses, listed on the <a href="{{base}}licenses/">licenses page</a>.</p>

      <h2>7. Third-party services and links</h2>
      <p>The site is hosted on a third-party static hosting provider and, if enabled, may display advertising from Google AdSense on guide articles. Your use of those third-party services may be subject to their own terms and privacy policies. External links are provided for convenience; we do not control and are not responsible for third-party websites or content.</p>

      <h2>8. Disclaimer of warranties</h2>
      <p>FileFlow Tools is provided "as is" and "as available", without warranties of any kind, whether express, implied, or statutory, including implied warranties of merchantability, fitness for a particular purpose, accuracy, and non-infringement. We do not warrant that the site will be uninterrupted, secure, or error-free, that defects will be corrected, or that any conversion will be accurate, complete, or suitable for your needs. Some jurisdictions do not allow certain warranty exclusions, so parts of this section may not apply to you.</p>

      <h2>9. Limitation of liability</h2>
      <p>To the maximum extent permitted by law, the site owner and contributors will not be liable for any indirect, incidental, special, consequential, exemplary, or punitive damages, or for any loss of data, files, profits, goodwill, or business interruption, arising out of or related to your use of or inability to use FileFlow Tools, even if advised of the possibility of such damages. To the maximum extent permitted by law, the total aggregate liability for all claims relating to the site will not exceed the greater of the amount you paid us to use the site (which is zero for free use) or the minimum amount required by applicable law. Nothing in these terms limits liability that cannot be limited under applicable law.</p>

      <h2>10. Indemnity</h2>
      <p>You agree to defend, indemnify, and hold harmless the site owner from claims, damages, losses, and expenses (including reasonable legal fees) arising from your misuse of the site, your violation of these terms, or your processing of files without the necessary rights or permissions, to the extent permitted by law.</p>

      <h2>11. Changes to the service or terms</h2>
      <p>We may modify, suspend, or discontinue any part of the site at any time. We may also update these terms; the effective date at the top will change when we do. Your continued use after changes take effect means you accept the revised terms. If you do not agree, stop using the site.</p>

      <h2>12. Governing law and disputes</h2>
      <p>These terms are governed by the laws of <strong>[jurisdiction — site owner to complete]</strong>, without regard to conflict-of-law principles. Any dispute arising from these terms or the site will be brought exclusively in the courts located in <strong>[venue — site owner to complete]</strong>, unless mandatory consumer-protection law in your country of residence gives you the right to bring proceedings elsewhere. Before starting formal proceedings, please contact us so we can try to resolve the issue informally.</p>

      <h2>13. Severability and entire agreement</h2>
      <p>If any part of these terms is found unenforceable, the remaining provisions remain in full effect. These terms and the Privacy Policy are the entire agreement between you and the site owner regarding use of FileFlow Tools.</p>

      <h2>14. Contact</h2>
      <p>Questions about these terms can be sent to <a href="{{contactEmailHref}}">{{contactEmail}}</a> or through the <a href="{{base}}contact/">contact page</a>.</p>
    </div>
  </div>
</section>`;

  return {
    file: 'terms/index.html',
    path: 'terms/',
    pageId: 'terms',
    entry: 'info',
    title: 'Terms of Use – FileFlow Tools',
    description:
      'Terms of Use for FileFlow Tools: acceptable use, your responsibilities, supported functionality, limitations, disclaimers, and contact information.',
    body,
    jsonLd: [
      breadcrumbJsonLd(
        [
          { name: 'Home', path: '' },
          { name: 'Terms of Use', path: 'terms/' },
        ],
        ctx,
      ),
    ],
  };
}

function buildLicenses(ctx) {
  const body = `
<section class="page-shell">
  <div class="container container--narrow">
    ${renderBreadcrumbs([{ name: 'Home', path: '' }, { name: 'Licenses' }], ctx)}
    ${infoHeader({
      eyebrow: `${icon('code', 'icon icon--sm')} Open source`,
      title: 'Third-Party Licenses and Credits',
      lead: 'FileFlow Tools is built with open-source software. This page lists the components used at runtime, their licenses, and where to find the full license texts.',
    })}
    <div class="info-panel prose">
      <p>These components are distributed with the static site or loaded by the browser. Copyright and license rights remain with their respective authors. The versions below match the pinned dependencies in the project lockfile.</p>
      <div class="table-wrap license-table">
        <table class="data-table">
          <caption>Runtime and build components</caption>
          <thead>
            <tr><th scope="col">Component</th><th scope="col">Version</th><th scope="col">License</th><th scope="col">Used for</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>FFmpeg core</strong><br><code>@ffmpeg/core</code></td><td>0.12.10</td><td>GPL-2.0-or-later</td><td>Single-threaded WebAssembly audio engine for MP4 to MP3 and WAV to MP3</td></tr>
            <tr><td><strong>@ffmpeg/ffmpeg</strong></td><td>0.12.15</td><td>MIT</td><td>Browser wrapper and worker API for FFmpeg.wasm</td></tr>
            <tr><td><strong>@ffmpeg/util</strong></td><td>0.12.2</td><td>MIT</td><td>Utility helpers for ffmpeg.wasm</td></tr>
            <tr><td><strong>Mozilla PDF.js</strong><br><code>pdfjs-dist</code></td><td>6.5.438</td><td>Apache-2.0</td><td>Reading PDF pages and extracting positioned text items</td></tr>
            <tr><td><strong>pdf-lib</strong></td><td>1.17.1</td><td>MIT</td><td>Creating paginated PDFs for TXT to PDF</td></tr>
            <tr><td><strong>Vite</strong></td><td>8.4.4</td><td>MIT</td><td>Build tooling and module bundling (build-time)</td></tr>
          </tbody>
        </table>
      </div>

      <h2>FFmpeg and GPL obligations</h2>
      <p>The <code>@ffmpeg/core</code> package is distributed under the <strong>GNU General Public License version 2 or later (GPL-2.0-or-later)</strong>. Its unmodified static assets are included in the deployed site at <code>vendor/ffmpeg/ffmpeg-core.js</code> and <code>vendor/ffmpeg/ffmpeg-core.wasm</code>.</p>
      <p>If you deploy this site, you are distributing that binary. To meet GPL obligations, keep the license text and notice with the distribution, provide the corresponding source (the upstream ffmpeg.wasm source and build scripts, or a written offer), and do not add restrictions on the rights the GPL grants. The included <a href="{{base}}licenses/FFMPEG-NOTICE.txt">FFmpeg notice</a> records the package version, upstream repository, and source links. This page is not legal advice; consult a qualified professional if you are unsure about your deployment.</p>

      <h2>License texts and notices</h2>
      <ul>
        <li><a href="{{base}}licenses/GPL-2.0.txt">GNU General Public License, version 2</a> — applies to <code>@ffmpeg/core</code>.</li>
        <li><a href="{{base}}licenses/FFMPEG-NOTICE.txt">FFmpeg.wasm notice and source offer</a> — version, copyright, and upstream source information.</li>
        <li><a href="{{base}}licenses/MIT-ffmpeg.txt">MIT license</a> — applies to <code>@ffmpeg/ffmpeg</code> and <code>@ffmpeg/util</code>.</li>
        <li><a href="{{base}}licenses/Apache-2.0-pdfjs.txt">Apache License 2.0</a> — applies to Mozilla PDF.js (<code>pdfjs-dist</code>).</li>
        <li><a href="{{base}}licenses/MIT-pdf-lib.txt">MIT license</a> — applies to <code>pdf-lib</code>.</li>
      </ul>

      <h2>Upstream projects</h2>
      <ul>
        <li>FFmpeg.wasm and FFmpeg core: <a href="https://github.com/ffmpegwasm/ffmpeg.wasm" rel="noopener noreferrer" target="_blank">github.com/ffmpegwasm/ffmpeg.wasm</a></li>
        <li>FFmpeg: <a href="https://ffmpeg.org/" rel="noopener noreferrer" target="_blank">ffmpeg.org</a></li>
        <li>Mozilla PDF.js: <a href="https://github.com/mozilla/pdf.js" rel="noopener noreferrer" target="_blank">github.com/mozilla/pdf.js</a></li>
        <li>pdf-lib: <a href="https://github.com/Hopding/pdf-lib" rel="noopener noreferrer" target="_blank">github.com/Hopding/pdf-lib</a></li>
        <li>Vite: <a href="https://github.com/vitejs/vite" rel="noopener noreferrer" target="_blank">github.com/vitejs/vite</a></li>
      </ul>

      <h2>No external fonts, icons, or CDNs</h2>
      <p>FileFlow Tools uses system fonts and original inline SVG icons. Conversion libraries and their workers are served from this same site, not from third-party CDNs. If the site owner enables Google AdSense on guide articles, the AdSense script loads from Google only on those eligible pages.</p>
    </div>
  </div>
</section>`;

  return {
    file: 'licenses/index.html',
    path: 'licenses/',
    pageId: 'licenses',
    entry: 'info',
    title: 'Third-Party Licenses and Credits – FileFlow Tools',
    description:
      'Open-source components used by FileFlow Tools, including FFmpeg.wasm (GPL-2.0-or-later), Mozilla PDF.js (Apache-2.0), and pdf-lib (MIT), with license texts and notices.',
    body,
    jsonLd: [
      breadcrumbJsonLd(
        [
          { name: 'Home', path: '' },
          { name: 'Licenses', path: 'licenses/' },
        ],
        ctx,
      ),
    ],
  };
}

function buildNotFound(ctx) {
  const toolLinks = TOOLS.map((tool) => `<a href="${ctx.href(`${tool.slug}/`)}">${tool.shortName}</a>`).join('');
  const guideLinks = GUIDES.slice(0, 3)
    .map((guide) => `<a href="${ctx.href(`guides/${guide.slug}/`)}">${guide.navTitle || guide.title}</a>`)
    .join('');

  // The site used to be published as a project site at /fileflow-tools/ before
  // moving to the root of the user site. When built for the root, send visitors
  // who follow an old /fileflow-tools/... link to the matching new address.
  const legacyPrefix = '/fileflow-tools';
  const legacyRedirect =
    ctx.basePath === '/'
      ? `
  <script>
    (function () {
      var legacy = ${JSON.stringify(legacyPrefix)};
      var path = location.pathname;
      if (path === legacy || path.indexOf(legacy + '/') === 0) {
        var rest = path.slice(legacy.length);
        if (rest === '' || rest === '/' || rest === '/index.html') rest = '/';
        location.replace(rest + location.search + location.hash);
      }
    })();
  </script>`
      : '';

  const body = `
<section class="page-shell">
  <div class="container not-found">
    <span class="not-found-code" aria-hidden="true">404</span>
    <h1>We couldn't find that page</h1>
    <p>The link may be broken or the page may have moved. Pick up from one of these places instead.</p>
    <div class="not-found-actions">
      <a class="btn btn-primary btn-lg" href="${ctx.basePath}">${icon('arrow-left', 'icon icon--sm')} Go to homepage</a>
      <a class="btn btn-secondary btn-lg" href="${ctx.basePath}#tools">${icon('layers', 'icon icon--sm')} Browse all tools</a>
    </div>
    <div class="not-found-links" aria-label="Popular pages">
      ${toolLinks}
      ${guideLinks}
    </div>
  </div>
</section>`;

  return {
    file: '404.html',
    path: '404.html',
    pageId: 'not-found',
    entry: 'info',
    canonical: false,
    robots: 'noindex,follow',
    title: 'Page Not Found (404) – FileFlow Tools',
    description:
      'The page you were looking for could not be found. Browse free browser-based file converters and guides from the FileFlow Tools homepage.',
    extraHead: legacyRedirect,
    body,
    jsonLd: [],
  };
}

export function buildInfoPages(ctx) {
  return [buildAbout(ctx), buildContact(ctx), buildPrivacy(ctx), buildTerms(ctx), buildLicenses(ctx), buildNotFound(ctx)];
}

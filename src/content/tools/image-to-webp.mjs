export default {
  lead: 'Shrink JPG and PNG images by converting them to WebP in your browser. Preview the result, adjust quality, compare file sizes, and download — no upload required.',
  howToTitle: 'How to convert an image to WebP',
  steps: [
    {
      title: 'Add a JPG or PNG image.',
      text: 'Drag and drop the file onto the box above or select <strong>Browse files</strong>. A preview appears with the original format, pixel dimensions, and file size.',
    },
    {
      title: 'Adjust the output quality.',
      text: 'Use the quality slider (10–100%) to trade detail for file size. <strong>80%</strong> is a good starting point for photos. The hint below the slider explains what each range is best for.',
    },
    {
      title: 'Select <em>Convert to WebP</em>.',
      text: 'The image is encoded on your device, in a background worker when the browser supports it. A progress panel is shown, and you can cancel while it works.',
    },
    {
      title: 'Compare sizes and download.',
      text: 'The converted preview appears beside the original, with the WebP file size and the percentage saved. Select <strong>Download WebP</strong>, or move the quality slider and convert again.',
    },
  ],
  bodyHtml: `
<section class="content-block" id="what-webp-does">
  <h2>What WebP does</h2>
  <p>WebP is a modern image format designed for the web. It uses more efficient compression than older JPEG and PNG encoders, supports transparency, and usually produces noticeably smaller files for photographs. This converter turns JPG and PNG images into <strong>lossy WebP</strong> using your browser's built-in canvas encoder.</p>
  <p>The output keeps the original width and height — nothing is resized or cropped. PNG transparency is preserved, while JPG images are re-encoded from their decoded pixels. Because the browser draws the image onto a canvas and encodes it again, metadata such as camera details and GPS coordinates is not copied into the WebP file.</p>
</section>

<section class="content-block" id="quality-guide">
  <h2>Choosing a quality setting</h2>
  <p>The slider is a compression setting, not a percentage of the original file size. Lower values tell the encoder to discard more visual detail; higher values keep more detail and spend more bytes. The tool always shows the actual before-and-after sizes so you can judge the result for your image.</p>
  <div class="table-wrap">
    <table class="data-table">
      <caption>Suggested WebP quality ranges for different images</caption>
      <thead><tr><th scope="col">Quality</th><th scope="col">Best for</th><th scope="col">What to expect</th></tr></thead>
      <tbody>
        <tr><td><strong>50–70%</strong></td><td>Thumbnails, quick previews, simple graphics</td><td>Very small files; fine texture and sharp edges become visibly softer.</td></tr>
        <tr><td><strong>75–85%</strong></td><td>Most photographs (default: 80%)</td><td>A strong balance of size and visual quality for web pages and sharing.</td></tr>
        <tr><td><strong>85–95%</strong></td><td>Detailed photos, product shots, images with fine text</td><td>Larger files, but edges, lettering, and textures hold up better.</td></tr>
        <tr><td><strong>95–100%</strong></td><td>High-quality keepsakes or further editing</td><td>Largest files; sometimes no smaller than the original JPG or PNG.</td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="content-block" id="worked-example">
  <h2>Worked example: a 1600 × 1067 photo-like image</h2>
  <p>To make the trade-off concrete, we converted one original 1600 × 1067 photo-like test image — a gradient landscape with fine grain — saved as both JPG and PNG. The table shows the actual WebP sizes produced by the browser encoder used on this page.</p>
  <div class="table-wrap">
    <table class="data-table">
      <caption>Measured WebP output for a 1600 × 1067 test image (Chrome canvas encoder)</caption>
      <thead>
        <tr><th scope="col">Quality</th><th scope="col">From JPG (89.2 KB)</th><th scope="col">From PNG (1.18 MB)</th><th scope="col">Best for</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>50%</strong></td><td>16.6 KB · 81% smaller</td><td>16.1 KB · 99% smaller</td><td>Small thumbnails</td></tr>
        <tr><td><strong>60%</strong></td><td>18.1 KB · 80% smaller</td><td>17.6 KB · 99% smaller</td><td>Previews where size matters most</td></tr>
        <tr><td><strong>75%</strong></td><td>21.2 KB · 76% smaller</td><td>20.2 KB · 98% smaller</td><td>Web photos</td></tr>
        <tr><td><strong>80%</strong> (default)</td><td>25.8 KB · 71% smaller</td><td>24.4 KB · 98% smaller</td><td>Most photographs</td></tr>
        <tr><td><strong>90%</strong></td><td>42.9 KB · 52% smaller</td><td>38.0 KB · 97% smaller</td><td>Detailed photos and fine text</td></tr>
        <tr><td><strong>95%</strong></td><td>69.4 KB · 22% smaller</td><td>66.4 KB · 95% smaller</td><td>High-quality keepsakes</td></tr>
      </tbody>
    </table>
  </div>
  <p>Two patterns are worth noticing. First, the PNG reduction is unusually dramatic because lossless PNG files of detailed, grainy images are large to begin with; the JPG comparison is the tougher test. Second, moving from 50% to 95% makes the WebP more than four times larger (16.6 KB to 69.4 KB from the JPG), while 80% stays close to 75% in size and usually looks nearly identical at normal viewing sizes. Your own image will produce different numbers, which is why the converter always reports the real before-and-after sizes.</p>
</section>

<section class="content-block" id="when-not-smaller">
  <h2>When WebP may not be smaller</h2>
  <p>WebP is usually smaller than a comparable JPG or PNG, but it is not guaranteed. A WebP can end up larger than the original when:</p>
  <ul>
    <li><strong>The original is already heavily optimized</strong> — many websites serve compressed WebP or AVIF files, and converting a tiny, already-compressed JPG at high quality adds overhead.</li>
    <li><strong>The quality is set very high</strong> — 95–100% on a noisy or detailed photo can cost more bytes than the source JPEG.</li>
    <li><strong>The image is very small</strong> — a 64 × 64 icon may not benefit from a new format's container and headers.</li>
    <li><strong>The image is a simple graphic with few colors</strong> — a well-optimized PNG or SVG can be smaller for flat logos and diagrams, especially with transparency.</li>
  </ul>
  <p>When the converted WebP is larger, the result message says so and suggests lowering the quality. Always check the preview and the reported size before replacing the original.</p>
</section>

<section class="content-block" id="supported-limitations">
  <h2>Supported inputs and limitations</h2>
  <div class="info-grid">
    <div class="info-card">
      <h3>Supported inputs</h3>
      <ul>
        <li>JPG, JPEG, and PNG images, including PNGs with transparent backgrounds.</li>
        <li>Output keeps the original pixel dimensions and aspect ratio.</li>
        <li>Quality can be set from 10% to 100% in 5% steps.</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Not supported</h3>
      <ul>
        <li>GIF, SVG, HEIC, AVIF, BMP, TIFF, and animated images.</li>
        <li>Resizing, cropping, rotating, or combining images.</li>
        <li>Copying EXIF, ICC, or XMP metadata into the WebP file.</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Browser support</h3>
      <ul>
        <li>Current Chrome, Edge, Firefox, and Safari can encode WebP through canvas.</li>
        <li>The converter checks for WebP support before starting and shows a clear message if your browser cannot create WebP files.</li>
        <li>OffscreenCanvas in a Web Worker is used when available, with a main-thread fallback for other browsers.</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Privacy and memory</h3>
      <ul>
        <li>Your image is decoded, previewed, and converted entirely on your device. Nothing is uploaded.</li>
        <li>Very large images (above 30 MB or 36 megapixels) show a warning because canvas memory can be limited on phones and older computers.</li>
        <li>Original and converted previews use temporary browser object URLs that are released when you clear the image or leave the page.</li>
      </ul>
    </div>
  </div>
</section>

<section class="content-block" id="tips">
  <h2>Tips for smaller, better-looking WebP images</h2>
  <ul>
    <li><strong>Resize first if you can.</strong> This tool keeps the pixel dimensions, so a 6000-pixel photo stays 6000 pixels wide. If you only need a 1600-pixel image for a blog post, resize it in a photo editor before converting.</li>
    <li><strong>Start at 80% for photos.</strong> Compare the converted preview with the original, then lower the quality in steps until you see a difference that matters to you.</li>
    <li><strong>Use 85–95% for fine text.</strong> Screenshots and graphics with small lettering show compression artifacts sooner than natural photos.</li>
    <li><strong>Check transparency on PNGs.</strong> The checkerboard behind the previews shows transparent areas. If the WebP preview preserves them, the output will too.</li>
    <li><strong>Keep the original.</strong> Save the WebP as an additional web-ready file rather than deleting your master JPG or PNG.</li>
  </ul>
</section>`,
  faqs: [
    {
      question: 'Is the Image to WebP converter free?',
      answer:
        'Yes. FileFlow Tools is free to use with no account, watermark, or software installation. The conversion happens in your browser.',
    },
    {
      question: 'Are my images uploaded?',
      answer:
        'No. Your image is decoded, previewed, and converted on your device using the browser canvas. The file, its name, and the WebP output never leave your browser.',
    },
    {
      question: 'Does converting to WebP reduce image quality?',
      answer:
        'This tool creates lossy WebP files, so some detail is discarded depending on the quality slider. At 80% most photos look very close to the original while becoming much smaller. PNG transparency is preserved, and the original file is never changed.',
    },
    {
      question: 'Which browsers can create WebP images?',
      answer:
        'Current versions of Chrome, Edge, Firefox, and Safari support WebP encoding through canvas. The converter checks before starting and shows a clear message if your browser cannot encode WebP.',
    },
    {
      question: 'Why is my WebP file larger than the original?',
      answer:
        'The original may already be heavily optimized, very small, or saved at high quality. The quality slider may also be set too high for that image. Lower the quality and convert again — the tool reports the actual difference in size.',
    },
    {
      question: 'Does WebP preserve transparency?',
      answer:
        'Yes. Transparent areas in PNG images are preserved in the WebP output. The checkerboard behind the preview shows where the image is transparent.',
    },
    {
      question: 'Does the converter resize my image?',
      answer:
        'No. The output keeps the exact width and height of the original. If you need smaller dimensions, resize the image in a photo editor first, then convert it to WebP.',
    },
    {
      question: 'What happens to EXIF and GPS metadata?',
      answer:
        'It is not copied to the WebP file. Drawing the image onto a canvas and encoding it again keeps the visible pixels (with orientation applied) but drops camera details, timestamps, and location data. That is often better for privacy when publishing images.',
    },
  ],
};

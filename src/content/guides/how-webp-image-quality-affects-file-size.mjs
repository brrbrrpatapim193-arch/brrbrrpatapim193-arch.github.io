export default `
<p>WebP has become the default image format for many websites because it often cuts file sizes dramatically compared with JPEG and PNG. But the quality slider that controls WebP compression is easy to misread: 80% does not mean “80% of the original size,” and moving it can change file size far more than image quality — or the other way around.</p>
<p>This guide explains how the quality setting works, shows a worked example with real file sizes, and gives practical settings for photos, screenshots, and transparent graphics. You can follow along with the <a href="{{base}}image-to-webp/">Image to WebP converter</a>.</p>

<h2 id="how-webp-quality-works">What the WebP quality slider actually does</h2>
<p>This converter uses your browser's lossy WebP encoder. The quality value tells the encoder how aggressively to simplify the image:</p>
<ul>
  <li><strong>Lower quality</strong> discards more fine detail, smooths textures, and spends fewer bytes describing each block of pixels.</li>
  <li><strong>Higher quality</strong> preserves more detail and allocates more bytes, so the WebP file grows.</li>
  <li><strong>100%</strong> still uses the lossy pipeline (just with minimal quantization); it is not a lossless mode, and the file can be larger than the original.</li>
</ul>
<p>Because the relationship between quality and file size is not linear, the only reliable way to choose a setting is to watch the actual converted size. FileFlow Tools shows the original size, the WebP size, and the percentage difference for every conversion.</p>

<h2 id="worked-example">Worked example: one image at different quality settings</h2>
<p>To show what the slider really changes, we took one original 1600 × 1067 photo-like test image (a gradient landscape with fine grain), saved it as both a JPG (89.2 KB) and a PNG (1.18 MB), and converted both at six quality settings using the same browser canvas encoder that powers the <a href="{{base}}image-to-webp/">Image to WebP converter</a>. These are the actual output sizes:</p>
<div class="table-wrap">
  <table class="data-table">
    <caption>Actual WebP sizes from a 1600 × 1067 test image (1 MB = 1,048,576 bytes)</caption>
    <thead>
      <tr><th scope="col">Quality</th><th scope="col">From JPG (89.2 KB)</th><th scope="col">Smaller than JPG</th><th scope="col">From PNG (1.18 MB)</th><th scope="col">Smaller than PNG</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>50%</strong></td><td>16.6 KB</td><td>81%</td><td>16.1 KB</td><td>99%</td></tr>
      <tr><td><strong>60%</strong></td><td>18.1 KB</td><td>80%</td><td>17.6 KB</td><td>99%</td></tr>
      <tr><td><strong>75%</strong></td><td>21.2 KB</td><td>76%</td><td>20.2 KB</td><td>98%</td></tr>
      <tr><td><strong>80%</strong> (default)</td><td>25.8 KB</td><td>71%</td><td>24.4 KB</td><td>98%</td></tr>
      <tr><td><strong>90%</strong></td><td>42.9 KB</td><td>52%</td><td>38.0 KB</td><td>97%</td></tr>
      <tr><td><strong>95%</strong></td><td>69.4 KB</td><td>22%</td><td>66.4 KB</td><td>95%</td></tr>
    </tbody>
  </table>
</div>
<p>What stands out is how non-linear the slider is. Going from 50% to 95% makes the WebP file roughly 4.2 times larger (16.6 KB to 69.4 KB from the JPG), even though the difference between 75% and 80% is only a few kilobytes. The PNG column shows enormous savings because lossless PNG files of detailed images are large to begin with; the JPG column is the fairer test of WebP against a format that is already compressed.</p>
<div class="callout callout--tip">
  <p><strong>Reading the example:</strong> for this image, 75–80% keeps the file around 21–26 KB from either source, while 90–95% pushes it toward 38–69 KB for extra detail that may only matter when zooming in. Test your own image at 75%, 80%, and 85% and compare both the preview and the reported size.</p>
</div>

<h2 id="settings-by-image-type">Practical settings by image type</h2>
<div class="table-wrap">
  <table class="data-table">
    <caption>Suggested starting points for WebP quality</caption>
    <thead><tr><th scope="col">Image type</th><th scope="col">Start at</th><th scope="col">Notes</th></tr></thead>
    <tbody>
      <tr><td>Photographs for a website or blog</td><td><strong>75–85%</strong></td><td>80% is the default. Compare the preview at 100% zoom to check textures and edges.</td></tr>
      <tr><td>Product photos and portfolios</td><td><strong>82–90%</strong></td><td>Fine details such as fabric, lettering on packaging, and reflections benefit from a little more headroom.</td></tr>
      <tr><td>Screenshots and images with text</td><td><strong>85–95%</strong></td><td>Sharp text reveals compression artifacts quickly. Keep quality high, or resize to the exact display size first.</td></tr>
      <tr><td>Transparent logos and illustrations</td><td><strong>85–95%</strong></td><td>WebP keeps transparency, but flat graphics may compress better as PNG or SVG. Compare the actual sizes.</td></tr>
      <tr><td>Thumbnails and decorative backgrounds</td><td><strong>55–75%</strong></td><td>Small display sizes hide compression, so lower quality saves the most space.</td></tr>
    </tbody>
  </table>
</div>

<h2 id="when-webp-is-larger">When WebP is not smaller</h2>
<p>WebP usually wins for photographs, but it is not automatically smaller for every image. A WebP can come out larger than the source when the original is already heavily compressed, when the quality slider is set very high, or when the image is tiny. Simple flat-color graphics can also compress better as an optimized PNG or SVG. When the result is larger, FileFlow Tools says so in the result summary and suggests trying a lower quality.</p>
<p>If you need a specific file-size budget, lower the slider in 5–10% steps and convert again. The tool keeps your image loaded, so comparing settings takes only a moment. Remember that the dimensions stay the same: a 4000-pixel-wide photo will still be 4000 pixels wide, even at 50% quality. Resizing to the size you actually display is usually the biggest saving of all.</p>

<h2 id="transparency-and-metadata">Transparency, orientation, and metadata</h2>
<ul>
  <li><strong>Transparency is preserved.</strong> PNG images with transparent backgrounds keep their alpha channel in the WebP output. The checkerboard behind the preview shows transparent areas.</li>
  <li><strong>Dimensions and orientation stay intact.</strong> The converter applies the image's orientation and keeps its width and height. Nothing is cropped or resized.</li>
  <li><strong>Metadata is not copied.</strong> Camera settings, timestamps, and GPS location embedded in the original are dropped because the browser re-encodes the visible pixels. That is helpful for privacy when publishing photos.</li>
  <li><strong>Colors are drawn through the browser canvas.</strong> For most photos this looks identical to the original; wide-gamut or CMYK images may shift slightly because browsers display them in standard sRGB.</li>
</ul>

<h2 id="troubleshooting">Troubleshooting</h2>
<h3>My browser says it cannot create WebP images</h3>
<p>WebP encoding is available in current versions of Chrome, Edge, Firefox, and Safari. Older browsers or restricted webviews may not support it. Update your browser or try a different one; the converter checks for support before it starts and explains the problem instead of failing silently.</p>
<h3>The image will not load</h3>
<p>The converter accepts JPG and PNG files. GIF, SVG, HEIC (common on iPhones), AVIF, and BMP files are rejected, as are damaged files or files whose extension does not match their contents. Convert HEIC photos to JPG with your phone or photo app first.</p>
<h3>The preview looks different from the original</h3>
<p>Check the quality value. At 50–60%, fine textures, hair, foliage, and small text can look blocky or soft. Raise the quality to 80–90% and convert again. If colors look slightly different, the original may use a wide-gamut color profile that the browser converts to sRGB when drawing it.</p>
<h3>The conversion fails on a very large image</h3>
<p>Decoding and re-encoding a huge photo uses a lot of memory. Images above 30 MB or 36 megapixels show a warning. Close other tabs, resize the image first, or use a desktop or laptop with more free RAM.</p>

<h2 id="next-step">Try it with your own image</h2>
<p>Open the <a href="{{base}}image-to-webp/">Image to WebP converter</a>, load a JPG or PNG, and move the quality slider while watching the preview and file size. For a related walkthrough, read <a href="{{base}}guides/how-mp3-bitrate-affects-file-size/">how MP3 bitrate affects file size</a> — the same trade-off between quality and size applies to audio.</p>
`;

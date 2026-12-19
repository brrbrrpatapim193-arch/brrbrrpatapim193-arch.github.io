export default `
<p>You open a PDF, try to highlight a sentence, and nothing happens. Or you press Ctrl+F, search for a word you can clearly see on the page, and the reader finds zero matches. The document looks normal, but underneath it is not text at all — it is a picture of text.</p>
<p>This is the most common reason a <a href="{{base}}pdf-to-text/">PDF to Text converter</a> returns an empty result. Understanding the difference between digital and scanned PDFs will save you a lot of frustration.</p>

<h2 id="digital-vs-scanned">Digital PDFs vs. scanned PDFs</h2>
<p>A <strong>digital PDF</strong> is created by software that still knows about characters: a word processor exporting a report, a browser printing a webpage, or an invoicing system generating a receipt. The file contains text objects with font and position information. You can select the words, search them, and extract them.</p>
<p>A <strong>scanned PDF</strong> is usually created by a scanner, a phone scanning app, or a multifunction printer. Each page is an image — often a JPEG or a compressed black-and-white bitmap — placed inside a PDF wrapper. The PDF format does not care that the image happens to show letters. As far as a text extractor is concerned, the page is blank.</p>
<p>There is also a middle case: a <strong>searchable scan</strong>. Scanning software can run OCR and place an invisible text layer behind the page image. Those PDFs usually extract text just fine, although the accuracy depends on the quality of the OCR pass. Some documents mix all three kinds of pages, so one chapter can extract cleanly while an appendix comes back empty.</p>

<h2 id="how-to-check">How to check whether a PDF has selectable text</h2>
<ol class="steps-list">
  <li><strong>Try selecting a sentence.</strong> Drag across a line with your mouse or long-press on a phone. If a colored highlight appears over individual words, there is a text layer. If the whole page highlights like an image, there is not.</li>
  <li><strong>Search for a word you can see.</strong> Press Ctrl+F (Cmd+F on Mac) and type a distinctive word from the page. No match on a clean, readable page is a strong sign that the text is an image.</li>
  <li><strong>Try copying and pasting.</strong> Select the page and paste into a plain-text editor. Image-only pages paste nothing or paste a single unhelpful character.</li>
  <li><strong>Run it through the converter.</strong> With <a href="{{base}}pdf-to-text/">PDF to Text</a>, an image-only selection shows a message explaining that no selectable text was found. That is expected behavior, not a bug in your file.</li>
</ol>
<div class="callout callout--tip">
  <p><strong>File size is only a hint.</strong> A 20 MB PDF is often a scan, but a small PDF can also be image-only. Always test selection or search before assuming the file is broken.</p>
</div>

<h2 id="why-ocr-is-different">Why OCR is different from text extraction</h2>
<p>Text extraction is like reading a label that is already printed in a language you know. OCR — optical character recognition — is like looking at a photograph of a sign and guessing which letters it shows. It needs a trained model, image preprocessing, and language data, and it can still misread similar-looking characters.</p>
<p>OCR is genuinely useful, but it is heavier and less predictable than extraction. It can confuse <code>1</code>, <code>l</code>, and <code>I</code>; merge columns; or invent punctuation in noisy scans. It also needs language-specific data for non-Latin scripts. That is why FileFlow Tools keeps OCR out of the initial release and focuses on doing text extraction accurately and privately. When no text is found, the tool tells you directly rather than sending your document to an unknown server.</p>

<h2 id="options">Your options for getting text from a scanned PDF</h2>
<h3>1. Find the original digital file</h3>
<p>If the PDF came from a report, invoice, or ebook, the best option is to download the original export instead of a scan. Digital originals extract perfectly and are usually smaller.</p>
<h3>2. Re-export from the source app</h3>
<p>If the PDF was printed to a "PDF printer" from a webpage or application, check whether the export settings saved it as an image. Re-exporting with the normal "Save as PDF" or "Export" option often restores the text layer.</p>
<h3>3. Use OCR in a tool you trust</h3>
<p>For scanned pages, use an OCR feature in a PDF editor, your scanner's bundled software, or a dedicated OCR tool. Many OCR tools can save a searchable PDF or a plain TXT file. If the document is confidential, prefer offline OCR software on your own computer over an online upload service.</p>
<h3>4. Transcribe short sections manually</h3>
<p>For a one-page form or a short letter, typing the important lines is often faster than cleaning up OCR mistakes. You can then paste the text into the <a href="{{base}}txt-to-pdf/">TXT to PDF converter</a> if you need a clean new PDF.</p>

<h2 id="better-ocr">Tips for cleaner OCR results</h2>
<ul>
  <li><strong>Scan at 300 dpi.</strong> Lower resolutions lose the small gaps inside letters; very high resolutions slow OCR down without improving accuracy.</li>
  <li><strong>Straighten pages.</strong> A tilt of more than a degree or two makes lines run into each other.</li>
  <li><strong>Use good contrast.</strong> Gray or yellowed backgrounds, shadows, and show-through from the back of the page all cause errors.</li>
  <li><strong>Choose the right language.</strong> Selecting the document's language helps the OCR engine use sensible dictionaries. Mixed-language documents may need separate passes.</li>
  <li><strong>Proofread numbers and names.</strong> OCR is most likely to fail on account numbers, dates, and proper nouns. Always check those by hand.</li>
</ul>

<h2 id="other-empty-results">Other reasons extraction can fail</h2>
<p>Not every empty result is a scan. A PDF can also refuse to extract text when:</p>
<ul>
  <li><strong>It is password-protected.</strong> The reader cannot open the document at all without removing the password first.</li>
  <li><strong>Text was converted to outlines.</strong> Some design tools export letters as vector shapes, which look like text but have no character data.</li>
  <li><strong>Fonts lack a character map.</strong> Old or unusual PDFs may draw recognizable letters without storing which Unicode characters they represent. PDF.js can sometimes reconstruct them, but not always.</li>
  <li><strong>The file is damaged.</strong> Incomplete downloads or corrupted cross-reference tables stop the reader before any page is read.</li>
</ul>
<p>In each case, the converter shows a specific error instead of silently producing an empty TXT file. For image-only pages you will see the scanned-PDF notice; for password-protected or damaged files you will see an explanation of what to fix.</p>

<h2 id="next-step">Next step</h2>
<p>If your PDF has selectable text, the <a href="{{base}}pdf-to-text/">PDF to Text converter</a> will extract it locally in seconds. For a full walkthrough of page ranges, separators, and editing, read <a href="{{base}}guides/how-to-extract-text-from-a-pdf/">How to extract text from a PDF</a>.</p>
`;

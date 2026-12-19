export default {
  lead: 'Pull selectable text out of a PDF without uploading it. Choose all pages or a range, edit the result, copy it, or download it as a plain TXT file.',
  howToTitle: 'How to extract text from a PDF',
  steps: [
    {
      title: 'Add your PDF.',
      text: 'Drag and drop the file onto the box above or select <strong>Browse files</strong>. The page count appears once Mozilla PDF.js has read the document in your browser.',
    },
    {
      title: 'Choose which pages to read.',
      text: 'Keep <strong>All pages</strong> selected, or choose <strong>Selected pages</strong> and enter a range such as <code>1-3, 5, 8-10</code>. Total pages are shown next to the setting.',
    },
    {
      title: 'Decide on page separators.',
      text: 'With the checkbox on, each page starts with <code>--- Page N ---</code> so quotes and sections stay identifiable. Turn it off for continuous text.',
    },
    {
      title: 'Select <em>Extract text</em>.',
      text: 'Progress is shown page by page, and you can cancel during extraction. When it finishes, the text appears in an editable box with live character and word counts.',
    },
    {
      title: 'Copy, edit, or download.',
      text: 'Tidy the text if needed, use <strong>Copy text</strong>, or select <strong>Download TXT</strong> to save a plain-text file named after your PDF. <strong>Clear text</strong> empties the editor without closing the PDF.',
    },
  ],
  bodyHtml: `
<section class="content-block" id="how-extraction-works">
  <h2>How PDF text extraction works</h2>
  <p>A digital PDF stores text as positioned pieces of text rather than editable paragraphs. Mozilla PDF.js reads those pieces in your browser, and this tool groups them into lines using their baseline positions and spacing. The result is plain text with line breaks — not a copy of the page design.</p>
  <p>Bold, italics, font sizes, colors, columns, tables, images, and annotations are not preserved. That is normal for text extraction. The editable text area lets you fix reading order or remove headers before you copy or download the result.</p>
</section>

<section class="content-block" id="page-ranges">
  <h2>Choosing pages and separators</h2>
  <p>Page numbers follow the PDF's internal page order, which may differ from page numbers printed on the page. Ranges are combined in ascending order, and overlapping entries are merged so no page is extracted twice.</p>
  <div class="table-wrap">
    <table class="data-table">
      <caption>Examples of page ranges you can enter</caption>
      <thead><tr><th scope="col">Input</th><th scope="col">Pages extracted</th></tr></thead>
      <tbody>
        <tr><td><code>5</code></td><td>Only page 5.</td></tr>
        <tr><td><code>1-3</code></td><td>Pages 1, 2, and 3.</td></tr>
        <tr><td><code>2, 6, 9</code></td><td>Pages 2, 6, and 9.</td></tr>
        <tr><td><code>8-10, 2-3</code></td><td>Pages 2, 3, 8, 9, and 10.</td></tr>
        <tr><td><code>1–3</code> (en dash)</td><td>Same as <code>1-3</code>.</td></tr>
      </tbody>
    </table>
  </div>
  <p>If a range is empty, backwards (like <code>7-4</code>), out of bounds, or contains letters, extraction stops before reading anything and explains the problem next to the settings. With separators on, a two-page extraction starts each page with a marker:</p>
  <div class="callout">
    <p><code>--- Page 1 ---</code><br>First page text…<br><br><code>--- Page 2 ---</code><br>Second page text…</p>
  </div>
</section>

<section class="content-block" id="scanned-and-protected">
  <h2>Scanned PDFs, OCR, and protected files</h2>
  <div class="info-grid">
    <div class="info-card">
      <h3>Scanned PDFs have no text layer</h3>
      <p>A scan is a picture of a page inside a PDF. There are no text objects to extract, so the result is empty and the tool shows a helpful notice. <strong>OCR is not part of the initial release.</strong> Read <a href="{{base}}guides/why-some-pdfs-have-no-selectable-text/">why some PDFs have no selectable text</a> for ways to handle scans.</p>
    </div>
    <div class="info-card">
      <h3>Password-protected PDFs</h3>
      <p>If a PDF needs a password, the reader stops and explains that it is locked. Export an unlocked copy from the app that created it, then convert that copy. Never share a password or sensitive document with an online service just to remove protection.</p>
    </div>
    <div class="info-card">
      <h3>Damaged or unsupported PDFs</h3>
      <p>Files that are incomplete, not actually PDFs, or structurally damaged produce a clear error. Download or export the file again from its original source. Renaming a Word or text file to <code>.pdf</code> does not make it a valid PDF.</p>
    </div>
    <div class="info-card">
      <h3>Editable output and counts</h3>
      <p>The extracted text appears in an editable box. Character and word counts update as you type, and <strong>Copy text</strong>, <strong>Download TXT</strong>, and <strong>Clear text</strong> work on whatever is currently in the box.</p>
    </div>
  </div>
</section>

<section class="content-block" id="limitations">
  <h2>Reading order, examples, and limitations</h2>
  <p>PDF pages store drawing instructions, not paragraphs, so complex layouts can affect the order in which words come out. Simple letters, reports, and single-column books usually extract cleanly. Keep these limitations in mind:</p>
  <ul>
    <li><strong>Multi-column pages</strong> may be read across columns instead of down each one. Extract a single page first to check the order.</li>
    <li><strong>Tables and forms</strong> lose their cell structure and may arrive as separate lines or fragments.</li>
    <li><strong>Headers and footers</strong> often appear between paragraphs or at the top of each extracted page.</li>
    <li><strong>Text inside images</strong> — charts, screenshots, signatures — is never extracted.</li>
    <li><strong>Unusual fonts</strong> without a proper character map may produce garbled or missing symbols.</li>
  </ul>
  <div class="callout callout--tip">
    <p><strong>Worked example:</strong> extracting pages 2–4 of a 10-page report returns text from pages 2, 3, and 4 in that order, with a separator before each page when separators are on. A four-page text-based PDF might yield around 1,800 words, while the same four pages saved as scans may yield nothing without OCR.</p>
  </div>
</section>

<section class="content-block" id="tips">
  <h2>Tips for cleaner extracted text</h2>
  <ul>
    <li>For a long or multi-column document, extract one page first and check the reading order before processing everything.</li>
    <li>Turn off page separators when you want continuous prose; keep them on when you need to cite page numbers.</li>
    <li>Edit out running headers, footers, and page numbers in the text area before downloading.</li>
    <li>Keep the original PDF: the TXT file contains plain text only and cannot restore layout or images.</li>
  </ul>
</section>`,
  faqs: [
    {
      question: 'Is PDF to Text free?',
      answer:
        'Yes. The converter is free to use with no account, watermark, or installation. Everything runs in your browser.',
    },
    {
      question: 'Are my PDFs uploaded to a server?',
      answer:
        'No. Mozilla PDF.js reads the PDF inside your browser tab. The document, its filename, and the extracted text never leave your device.',
    },
    {
      question: 'Why did I get no text from my PDF?',
      answer:
        "The selected pages probably contain images instead of selectable text — a scanned document. OCR is not supported in this version. Try another page range, or read our guide on why some PDFs have no selectable text for other options.",
    },
    {
      question: 'Can I open a password-protected PDF?',
      answer:
        'No. The converter shows a clear message when a PDF requires a password. Remove the password by exporting an unlocked copy from the original app, then try again.',
    },
    {
      question: 'Can I extract only certain pages?',
      answer:
        'Yes. Choose Selected pages and enter a range such as 1-3, 5, 8-10. Pages are combined in ascending order, and invalid or out-of-range entries are explained before extraction starts.',
    },
    {
      question: 'Why is the extracted text out of order or missing formatting?',
      answer:
        "PDFs store positioned text fragments, not paragraphs. Multi-column layouts, tables, headers, and footers can change reading order, and formatting such as bold, columns, and images is not preserved. Use the editable text area to tidy the result.",
    },
    {
      question: 'Can I edit the extracted text before downloading?',
      answer:
        'Yes. The text area is fully editable. Character and word counts update as you type, and Copy text and Download TXT use your edited version.',
    },
    {
      question: 'Is OCR supported?',
      answer:
        'Not in the initial release. OCR requires image recognition and language models, which are outside the scope of this privacy-first text extractor. The tool tells you when no selectable text is found.',
    },
  ],
};

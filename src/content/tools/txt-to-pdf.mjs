export default {
  lead: 'Turn plain text notes, scripts, or manuscripts into a clean, paginated PDF. Upload a TXT file or paste text, choose your page size and margins, and download the PDF — all in your browser.',
  howToTitle: 'How to convert TXT to PDF',
  steps: [
    {
      title: 'Add your text.',
      text: 'Drag a <code>.txt</code> file onto the box above, select <strong>Browse files</strong>, or simply paste or type into the editor. Uploaded text loads into the editor, where you can still change it.',
    },
    {
      title: 'Choose a paper size.',
      text: 'Pick <strong>A4</strong> (210 × 297 mm) or <strong>US Letter</strong> (8.5 × 11 in) to match where you will print or read the PDF.',
    },
    {
      title: 'Set the font size and margins.',
      text: 'Choose 10–18 pt text and narrow, normal, or wide margins. Page numbers can be turned on or off. The defaults — A4, 12 pt, normal margins, page numbers on — suit most documents.',
    },
    {
      title: 'Select <em>Generate PDF</em>.',
      text: 'The text is wrapped and paginated automatically in a background worker. A progress panel shows that the PDF is being built, and you can cancel while it works.',
    },
    {
      title: 'Download and repeat.',
      text: 'Select <strong>Download PDF</strong> to save the file. Use <strong>Create another PDF</strong> to clear the text and start again; your layout settings are kept.',
    },
  ],
  bodyHtml: `
<section class="content-block" id="layout-options">
  <h2>Layout options explained</h2>
  <div class="info-grid">
    <div class="info-card">
      <h3>A4 or US Letter</h3>
      <p><strong>A4</strong> is 210 × 297 mm (about 8.27 × 11.69 in) and is standard in most of Europe, Asia, Africa, and Australia. <strong>US Letter</strong> is 8.5 × 11 in and is standard in the United States and parts of the Americas. Choose the size that matches your printer or reader.</p>
    </div>
    <div class="info-card">
      <h3>Font size</h3>
      <p>Text is set in Helvetica at 10, 11, 12, 14, 16, or 18 pt. <strong>12 pt</strong> is the default for comfortable reading. Larger sizes are useful for large-print copies, while 10 pt fits more words per page.</p>
    </div>
    <div class="info-card">
      <h3>Page margins</h3>
      <p>Choose <strong>Narrow</strong> (0.5 in / 12.7 mm), <strong>Normal</strong> (0.75 in / 19 mm), or <strong>Wide</strong> (1 in / 25.4 mm). Narrow margins fit more text per line and per page; wide margins leave more white space for notes or binding.</p>
    </div>
    <div class="info-card">
      <h3>Page numbers</h3>
      <p>When enabled, each page gets a centered footer such as <strong>Page 2 of 7</strong>. The footer sits inside the bottom margin, and pagination reserves a little space for it so text never overlaps the number.</p>
    </div>
  </div>
</section>

<section class="content-block" id="pagination">
  <h2>How automatic pagination and wrapping work</h2>
  <p>Your text is processed line by line. Existing line breaks and blank lines are preserved, tabs are expanded to spaces, and long lines wrap at word boundaries. If a single word is wider than the text area, it is split between characters rather than running into the margin. When a page runs out of vertical space, a new page starts automatically and the line that did not fit moves to the top of it.</p>
  <p>Trailing blank lines at the very end of the text are ignored so they do not create an empty final page. The converter supports up to <strong>2,000,000 characters</strong> and up to <strong>2,000 pages</strong> per PDF. Uploaded TXT files are limited to 5 MB.</p>
  <div class="callout callout--tip">
    <p><strong>Worked example:</strong> a 1,500-word script set on A4 at 12 pt with normal margins typically runs to about four to five pages, depending on paragraph breaks and dialogue lines. Switching to 14 pt or wide margins increases the page count; 10 pt with narrow margins reduces it.</p>
  </div>
</section>

<section class="content-block" id="fonts-languages">
  <h2>Fonts, languages, and text limitations</h2>
  <div class="callout callout--warning">
    <p><strong>Language support is limited to the built-in PDF font.</strong> The converter uses Helvetica, a standard PDF font with WinAnsi character coverage. That covers English and most Western European languages — including accented letters such as <em>á, é, ü, ñ, ç, ô</em> and punctuation like curly quotes, dashes, and the euro sign. It does <strong>not</strong> support Chinese, Japanese, Korean, Arabic, Hebrew, Hindi, Thai, Cyrillic, Greek, emoji, or many mathematical and decorative symbols.</p>
    <p>Before building the PDF, the converter checks every character against the font. If something cannot be displayed, it stops and shows examples of the unsupported characters instead of producing a PDF full of missing glyphs or question marks. Remove or replace those characters and try again.</p>
  </div>
  <ul>
    <li><strong>Plain text only:</strong> Markdown symbols such as <code>**bold**</code> or <code># Heading</code> appear literally. There is no bold, italic, underline, image, or table formatting.</li>
    <li><strong>Encoding:</strong> TXT files are decoded as UTF-8, which is the most common plain-text encoding. Legacy encodings may turn some characters into replacement symbols (<code>�</code>), which the converter will flag as unsupported.</li>
    <li><strong>No encryption or password protection:</strong> generated PDFs can be opened by anyone who has the file.</li>
    <li><strong>Not a PDF/A archival file:</strong> the output is a standard PDF using Helvetica, a font every PDF viewer provides. It is meant for reading and printing, not long-term archival certification.</li>
  </ul>
</section>

<section class="content-block" id="supported-limitations">
  <h2>Supported inputs and limitations</h2>
  <div class="info-grid">
    <div class="info-card">
      <h3>Supported inputs</h3>
      <ul>
        <li>Plain-text <code>.txt</code> files up to 5 MB, decoded as UTF-8.</li>
        <li>Text pasted or typed directly into the editor, up to 2,000,000 characters.</li>
        <li>English and most Western European characters covered by WinAnsi.</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Not supported</h3>
      <ul>
        <li>Binary files, Word documents, or renamed non-text files.</li>
        <li>Writing systems and symbols outside the built-in Helvetica character set.</li>
        <li>Documents longer than 2,000 pages or 2,000,000 characters.</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Performance</h3>
      <ul>
        <li>PDF layout and rendering run in a Web Worker using pdf-lib, so the page stays responsive.</li>
        <li>Large documents take a few moments to paginate. Exact progress is not reported, so an indeterminate progress bar is shown with a cancel button.</li>
        <li>Speed depends on your device and document length.</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Privacy</h3>
      <ul>
        <li>Your TXT file, pasted text, and generated PDF stay in your browser. Nothing is uploaded.</li>
        <li>Uploaded files are read locally and released when you close the page.</li>
        <li>No account, email address, or watermark is added to the PDF.</li>
      </ul>
    </div>
  </div>
</section>`,
  faqs: [
    {
      question: 'Is the TXT to PDF converter free?',
      answer:
        'Yes. FileFlow Tools is free to use with no account, watermark, or software installation. The PDF is generated in your browser.',
    },
    {
      question: 'Are my text and files uploaded?',
      answer:
        'No. Uploaded TXT files are read locally, and the PDF is built in a Web Worker inside your browser tab. Your text and document never leave your device.',
    },
    {
      question: 'Which languages can I use?',
      answer:
        'English and most Western European languages that use Latin letters and accents covered by the WinAnsi character set. Chinese, Japanese, Korean, Arabic, Hebrew, Hindi, Thai, Cyrillic, Greek, and emoji are not supported by the built-in PDF font, and the tool reports them before generating a file.',
    },
    {
      question: 'Can I upload a TXT file or paste text?',
      answer:
        'Both. Uploading a TXT file loads its contents into the editable text box, where you can adjust it. You can also paste or type text directly without uploading a file.',
    },
    {
      question: 'Why does my PDF have more pages than I expected?',
      answer:
        'Page count depends on paper size, font size, margins, and line breaks. Larger fonts, wider margins, US Letter paper, and many short or blank lines all add pages. Try 10–11 pt text or narrow margins if you need a shorter document.',
    },
    {
      question: 'Can I add bold, italics, or images?',
      answer:
        'No. TXT to PDF treats the input as plain text. Markdown symbols are printed as typed, and images, tables, and rich formatting are not supported.',
    },
    {
      question: 'Is there a size limit?',
      answer:
        'Yes. Uploaded TXT files can be up to 5 MB, and a generated PDF can contain up to 2,000,000 characters and 2,000 pages. Split larger documents into smaller parts.',
    },
    {
      question: 'Are page numbers optional?',
      answer:
        'Yes. Leave the page numbers checkbox on for a centered "Page X of Y" footer, or turn it off for an unnumbered document.',
    },
  ],
};

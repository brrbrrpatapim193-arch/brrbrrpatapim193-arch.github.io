export default `
<p>PDFs are designed to look the same on every screen, not to be easy to edit. Sometimes you only need a paragraph, a list of names, or several pages of a report as plain text you can paste into a document, spreadsheet, or notes app. That is exactly what text extraction does: it reads the text layer inside the PDF and rebuilds it as editable characters.</p>
<p>This guide shows how to use <a href="{{base}}pdf-to-text/">FileFlow Tools' PDF to Text converter</a>, how page ranges work, and what to do when a PDF refuses to give up its text.</p>

<h2 id="what-extraction-can-do">What PDF text extraction can and cannot do</h2>
<p>A digital PDF stores text as text, along with instructions for where each character or word should be drawn. Mozilla PDF.js, the reader used by this tool, reads those text objects and their positions. The converter then groups nearby pieces into lines and pages.</p>
<p>What you get is the <strong>words and line breaks</strong>, not the design. Bold, italics, font sizes, colors, columns, tables, images, and sticky notes are not carried over. A table that looks neat on the page often turns into a stream of lines in the extracted text. That is normal, and it is why the text area is editable before you download.</p>

<h2 id="steps">Step-by-step: extract text from a PDF</h2>
<ol class="steps-list">
  <li><strong>Open the <a href="{{base}}pdf-to-text/">PDF to Text converter</a>.</strong></li>
  <li><strong>Add a PDF.</strong> Drag it onto the drop zone or select <em>Browse files</em>. The page count appears once the file has been read. Nothing is uploaded.</li>
  <li><strong>Choose which pages to read.</strong> Keep <em>All pages</em> selected, or choose <em>Selected pages</em> and type a range such as <code>1-3, 5, 8-10</code>.</li>
  <li><strong>Decide on page separators.</strong> With the checkbox on, each page starts with a marker like <code>--- Page 2 ---</code>. Turn it off if you want continuous text.</li>
  <li><strong>Select <em>Extract text</em>.</strong> The progress area shows which page is being read.</li>
  <li><strong>Review, copy, or download.</strong> Edit the text if needed, use <em>Copy text</em>, or select <em>Download TXT</em> to save a plain-text file named after your PDF.</li>
</ol>

<h2 id="page-ranges">How page ranges work</h2>
<p>Page ranges let you skip covers, appendices, or pages you do not need. The page numbers match the PDF's own page order, which may not be the same as the page numbers printed on the paper.</p>
<div class="table-wrap">
  <table class="data-table">
    <caption>Examples of accepted page-range expressions</caption>
    <thead><tr><th scope="col">You type</th><th scope="col">What gets extracted</th></tr></thead>
    <tbody>
      <tr><td><code>5</code></td><td>Only page 5.</td></tr>
      <tr><td><code>1-3</code></td><td>Pages 1, 2, and 3.</td></tr>
      <tr><td><code>2, 6, 9</code></td><td>Pages 2, 6, and 9 in that order.</td></tr>
      <tr><td><code>8-10, 2-3</code></td><td>Pages 2, 3, 8, 9, and 10 — combined in ascending order.</td></tr>
      <tr><td><code>1–3</code> (en dash)</td><td>Accepted the same as <code>1-3</code>.</td></tr>
    </tbody>
  </table>
</div>
<p>If a number is outside the document, a range is backwards like <code>7-4</code>, or a segment is not a number, extraction stops before reading anything and explains the problem next to the settings. Overlapping entries such as <code>2-4, 3-5</code> are merged so no page is included twice.</p>

<h2 id="separators-and-editing">Page separators, editing, and counts</h2>
<p>Page separators are useful when you need to cite where a quote came from or split the text later. With separators on, a three-page extraction looks like this:</p>
<pre><code>--- Page 1 ---
Title and introduction...

--- Page 2 ---
Section heading
First paragraph...</code></pre>
<p>Every character you type in the text area updates the character and word counts below the box. The counts reflect your edits, so they are a quick way to check that a copy-paste did not drop half a paragraph. <em>Clear text</em> empties the editor without closing the PDF, so you can choose a different range and extract again.</p>

<h2 id="scanned-pdfs">Scanned PDFs and password-protected files</h2>
<h3>Scanned PDFs have no text layer</h3>
<p>A scanned document is usually a set of page images wrapped in a PDF. There are no text objects to read, so extraction returns nothing. FileFlow Tools detects this and shows a helpful message instead of an empty download. OCR is not part of the initial release; the <a href="{{base}}guides/why-some-pdfs-have-no-selectable-text/">guide to PDFs without selectable text</a> explains why and lists your options.</p>

<h3>Password-protected PDFs</h3>
<p>If a PDF is encrypted with a password, the reader cannot open it without that password. The converter stops and explains that the file is password-protected. Open the PDF in the app that created it, export or print an unlocked copy, and then run that copy through the converter. Never share passwords or sensitive documents with an online service just to remove protection.</p>

<h3>Damaged or unsupported PDFs</h3>
<p>Files that are incomplete, not actually PDFs, or use damaged internal structures produce a clear error. Try downloading or exporting the file again from the original source. Renaming a .docx or .txt file to .pdf does not make it a PDF.</p>

<h2 id="reading-order">Reading-order and formatting limitations</h2>
<p>PDF pages do not store paragraphs the way a word processor does. They store drawing instructions. Most simple documents come out in the right order, but a few layouts can trip up any text extractor:</p>
<ul>
  <li><strong>Multi-column pages</strong> may be read across the page instead of down each column, mixing sentences from neighboring columns.</li>
  <li><strong>Headers and footers</strong> often appear between paragraphs or at the top of each extracted page.</li>
  <li><strong>Tables and forms</strong> lose their cell structure and may arrive as separate fragments.</li>
  <li><strong>Text in images</strong> — charts, screenshots, signatures — is not extracted at all.</li>
  <li><strong>Unusual fonts</strong> without a proper character map can produce garbled letters or missing symbols.</li>
</ul>
<p>For a two-column academic paper, try extracting one page first and check the order before processing the whole document. If the order is wrong, manual selection or an OCR/layout tool may be needed. For ordinary reports, letters, and single-column books, the editable text area usually needs only light tidying.</p>

<h2 id="privacy">Your document stays on your device</h2>
<p>The PDF is read by PDF.js in your browser. The file, its pages, and the extracted text are never sent to FileFlow Tools or any other service. You can disconnect from the network after the page has loaded and still extract text. Closing or refreshing the page discards everything.</p>
<p>Try it now with the <a href="{{base}}pdf-to-text/">PDF to Text converter</a>, or read <a href="{{base}}guides/why-some-pdfs-have-no-selectable-text/">why some PDFs have no selectable text</a> if your first extraction comes back empty.</p>
`;

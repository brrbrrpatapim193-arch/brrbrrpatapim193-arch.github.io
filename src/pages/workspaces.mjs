import { icon } from '../site/icons.mjs';

function progressPanel() {
  return `<div class="progress-panel" data-progress hidden>
      <div class="progress-head">
        <span class="progress-label" data-progress-label role="status" aria-live="polite">Preparing…</span>
        <span class="progress-percent" data-progress-percent aria-hidden="true"></span>
      </div>
      <div class="progress-track" data-progress-track role="progressbar" aria-label="Conversion progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="progress-bar" data-progress-bar></div>
      </div>
      <p class="progress-note" data-progress-note></p>
    </div>`;
}

function feedbackPanels() {
  return `<div class="error-banner" data-error role="alert" hidden>
      <span class="error-icon">${icon('alert-triangle', 'icon icon--sm')}</span>
      <div><strong data-error-title>Conversion failed</strong><p data-error-message></p></div>
    </div>
    <div class="notice notice-info" data-status role="status" aria-live="polite" hidden></div>
    ${progressPanel()}`;
}

function workspaceTop(stepLabels, localLabel = 'Stays on this device') {
  return `<div class="workspace-top">
      <ol class="step-pills" aria-label="Conversion steps">
        ${stepLabels.map((label) => `<li>${label}</li>`).join('')}
      </ol>
      <span class="local-pill">${icon('lock', 'icon icon--sm')} ${localLabel}</span>
    </div>
    <noscript><p class="notice notice-warning">This converter runs in your browser with JavaScript. Please enable JavaScript to convert files.</p></noscript>`;
}

function dropzone({ id, accept, title, hint, meta, help, iconName = 'upload' }) {
  return `<label class="dropzone" for="${id}" data-dropzone>
      <span class="dropzone-icon">${icon(iconName)}</span>
      <span class="dropzone-title">${title}</span>
      <span class="dropzone-hint">${hint}</span>
      <span class="btn btn-primary dropzone-btn">${icon('folder', 'icon icon--sm')} Browse files</span>
      <span class="dropzone-meta">${meta}</span>
      <input class="visually-hidden-input" id="${id}" type="file" accept="${accept}" data-file-input aria-describedby="${id}-help">
    </label>
    <p id="${id}-help" class="field-help">${help}</p>`;
}

function fileCard(iconName) {
  return `<div class="file-card" data-file-card hidden>
      <span class="file-card-icon">${icon(iconName)}</span>
      <div class="file-card-info">
        <p class="file-card-name" data-file-name></p>
        <p class="file-card-meta" data-file-meta></p>
      </div>
      <button type="button" class="btn btn-ghost btn-sm" data-clear-file>Remove</button>
    </div>`;
}

function bitrateChoices(name) {
  const options = [
    { value: 96, label: '96 kbps', note: 'Smallest · voice' },
    { value: 128, label: '128 kbps', note: 'Good for speech' },
    { value: 192, label: '192 kbps', note: 'Balanced quality', checked: true, badge: 'Default' },
    { value: 256, label: '256 kbps', note: 'High quality' },
    { value: 320, label: '320 kbps', note: 'Maximum quality' },
  ];
  return options
    .map(
      (option) => `<label class="choice">
          <input type="radio" name="${name}" value="${option.value}"${option.checked ? ' checked' : ''}>
          <span class="choice-body">
            ${
              option.badge
                ? `<span class="choice-title"><strong>${option.label}</strong><span class="badge badge--primary">${option.badge}</span></span>`
                : `<strong>${option.label}</strong>`
            }
            <small>${option.note}</small>
          </span>
        </label>`,
    )
    .join('\n        ');
}

export function renderMp4Workspace() {
  return `<div class="workspace-card" data-audio-converter>
    ${workspaceTop(['1. Add MP4', '2. Choose quality', '3. Convert &amp; download'])}
    ${dropzone({
      id: 'mp4-file',
      accept: '.mp4,video/mp4,audio/mp4',
      title: 'Drag and drop your MP4 video here',
      hint: 'or choose a video from your device',
      meta: 'MP4 video only · Large files use more memory',
      help: 'Your video is processed inside this browser tab. Nothing is uploaded to a server.',
    })}
    ${fileCard('video')}
    <div class="notice notice-warning" data-warning hidden></div>
    <fieldset class="settings-group">
      <legend>Audio quality (bitrate)</legend>
      <p class="settings-help">Higher bitrates keep more detail and create larger MP3 files. 192 kbps is a balanced default for most recordings.</p>
      <div class="choice-grid choice-grid-5">
        ${bitrateChoices('mp4-bitrate')}
      </div>
      <p class="estimate-line" data-estimate></p>
    </fieldset>
    <div class="action-row" data-action-row>
      <button type="button" class="btn btn-primary btn-lg" data-convert disabled>${icon('zap', 'icon icon--sm')} Convert to MP3</button>
      <button type="button" class="btn btn-secondary btn-lg" data-cancel hidden>Cancel conversion</button>
    </div>
    ${feedbackPanels()}
    <div class="result-panel" data-result hidden>
      <div class="result-head">
        <span class="result-icon">${icon('check-circle')}</span>
        <div>
          <h3 tabindex="-1" data-result-heading>Your MP3 is ready</h3>
          <p data-result-summary></p>
        </div>
      </div>
      <audio class="audio-preview" data-audio-preview controls preload="metadata" aria-label="Preview of the converted MP3"></audio>
      <div class="result-actions">
        <a class="btn btn-success btn-lg" data-download href="#" download>${icon('download', 'icon icon--sm')} Download MP3</a>
        <button type="button" class="btn btn-secondary btn-lg" data-convert-another>${icon('refresh', 'icon icon--sm')} Convert another file</button>
      </div>
    </div>
  </div>`;
}

export function renderWavWorkspace() {
  return `<div class="workspace-card" data-audio-converter>
    ${workspaceTop(['1. Add WAV', '2. Choose bitrate', '3. Convert &amp; download'])}
    ${dropzone({
      id: 'wav-file',
      accept: '.wav,audio/wav,audio/x-wav,audio/wave',
      title: 'Drag and drop your WAV recording here',
      hint: 'or choose an audio file from your device',
      meta: 'WAV audio only · Large recordings use more memory',
      help: 'Your recording is processed inside this browser tab. Nothing is uploaded to a server.',
    })}
    ${fileCard('music')}
    <div class="notice notice-warning" data-warning hidden></div>
    <fieldset class="settings-group">
      <legend>MP3 bitrate</legend>
      <p class="settings-help">Choose how much detail to keep. The file details above include duration, sample rate, and channels so you can pick the right balance.</p>
      <div class="choice-grid choice-grid-5">
        ${bitrateChoices('wav-bitrate')}
      </div>
      <p class="estimate-line" data-estimate></p>
    </fieldset>
    <div class="action-row" data-action-row>
      <button type="button" class="btn btn-primary btn-lg" data-convert disabled>${icon('zap', 'icon icon--sm')} Convert to MP3</button>
      <button type="button" class="btn btn-secondary btn-lg" data-cancel hidden>Cancel conversion</button>
    </div>
    ${feedbackPanels()}
    <div class="result-panel" data-result hidden>
      <div class="result-head">
        <span class="result-icon">${icon('check-circle')}</span>
        <div>
          <h3 tabindex="-1" data-result-heading>Your MP3 is ready</h3>
          <p data-result-summary></p>
        </div>
      </div>
      <audio class="audio-preview" data-audio-preview controls preload="metadata" aria-label="Preview of the converted MP3"></audio>
      <div class="result-actions">
        <a class="btn btn-success btn-lg" data-download href="#" download>${icon('download', 'icon icon--sm')} Download MP3</a>
        <button type="button" class="btn btn-secondary btn-lg" data-convert-another>${icon('refresh', 'icon icon--sm')} Convert another file</button>
      </div>
    </div>
  </div>`;
}

export function renderPdfWorkspace() {
  return `<div class="workspace-card" data-pdf-converter>
    ${workspaceTop(['1. Add PDF', '2. Choose pages', '3. Extract &amp; save'])}
    ${dropzone({
      id: 'pdf-file',
      accept: '.pdf,application/pdf',
      title: 'Drag and drop your PDF here',
      hint: 'or choose a PDF from your device',
      meta: 'PDF only · Scanned PDFs contain images, not selectable text',
      help: 'Your PDF is read locally with Mozilla PDF.js. Nothing is uploaded to a server.',
    })}
    ${fileCard('file-text')}
    <fieldset class="settings-group">
      <legend>Pages to extract</legend>
      <p class="settings-help">Total pages in this PDF: <strong data-total-pages>—</strong>. Choose every page or enter a custom range.</p>
      <div class="page-mode-row" role="radiogroup" aria-label="Pages to extract">
        <label class="page-mode-option"><input type="radio" name="pdf-pages-mode" value="all" checked><span>All pages</span></label>
        <label class="page-mode-option"><input type="radio" name="pdf-pages-mode" value="selected"><span>Selected pages</span></label>
      </div>
      <div class="field range-field" data-range-field aria-disabled="true">
        <label for="pdf-page-range">Page range</label>
        <input class="text-input" id="pdf-page-range" type="text" inputmode="numeric" autocomplete="off" placeholder="e.g. 1-3, 5, 8-10" data-page-range disabled aria-describedby="pdf-range-help">
        <span class="field-help-inline" id="pdf-range-help">Use commas for single pages and hyphens for ranges. Pages are combined in ascending order.</span>
      </div>
      <div class="pdf-extra-options">
        <label class="checkbox-row"><input type="checkbox" data-separators checked><span>Add page separators (<code>--- Page 1 ---</code>) before each page</span></label>
      </div>
    </fieldset>
    <div class="action-row" data-action-row>
      <button type="button" class="btn btn-primary btn-lg" data-convert disabled>${icon('file-text', 'icon icon--sm')} Extract text</button>
      <button type="button" class="btn btn-secondary btn-lg" data-cancel hidden>Cancel</button>
    </div>
    ${feedbackPanels()}
    <div class="result-panel" data-result hidden>
      <div class="editor-head">
        <h3 tabindex="-1" data-result-heading>Extracted text</h3>
        <div class="editor-stats"><span data-char-count>0 characters</span> · <span data-word-count>0 words</span></div>
      </div>
      <label class="sr-only" for="pdf-output">Extracted text (editable)</label>
      <textarea id="pdf-output" class="text-editor" data-output spellcheck="false" placeholder="Extracted text will appear here. You can edit it before copying or downloading."></textarea>
      <div class="notice notice-info" data-empty-text hidden><strong>No selectable text was found in the selected pages.</strong> This PDF may be a scanned image or contain only graphics. OCR is not supported in this version. Try a different page range, or read <a href="{{base}}guides/why-some-pdfs-have-no-selectable-text/">why some PDFs have no selectable text</a>.</div>
      <div class="result-actions">
        <button type="button" class="btn btn-secondary" data-copy disabled>${icon('copy', 'icon icon--sm')} Copy text</button>
        <button type="button" class="btn btn-primary" data-download disabled>${icon('download', 'icon icon--sm')} Download TXT</button>
        <button type="button" class="btn btn-ghost" data-clear disabled>${icon('trash', 'icon icon--sm')} Clear text</button>
      </div>
      <p class="copy-feedback" data-copy-feedback role="status" aria-live="polite"></p>
    </div>
  </div>`;
}

export function renderTxtWorkspace() {
  return `<div class="workspace-card" data-txt-pdf-converter>
    ${workspaceTop(['1. Add text', '2. Choose layout', '3. Generate &amp; download'])}
    ${dropzone({
      id: 'txt-file',
      accept: '.txt,text/plain',
      title: 'Drag and drop a TXT file here',
      hint: 'or choose a plain-text file from your device',
      meta: 'TXT only · UTF-8 recommended · Up to 5 MB',
      help: 'You can also paste or type text below. Your file is read inside this browser tab.',
    })}
    ${fileCard('file-text')}
    <div class="or-divider"><span>or paste or type your text</span></div>
    <div class="field">
      <label for="txt-content">Text to convert</label>
      <textarea id="txt-content" class="text-editor text-editor--input" data-text-input placeholder="Paste or type your text here..." spellcheck="true" maxlength="2000000" aria-describedby="txt-text-meta"></textarea>
      <div class="field-meta" id="txt-text-meta">
        <span data-text-stats>0 characters · 0 words</span>
        <span>Plain text · English and most Western European languages</span>
      </div>
    </div>
    <fieldset class="settings-group">
      <legend>PDF layout</legend>
      <p class="settings-help">Text wraps automatically and new pages are added as needed. Your layout settings are kept when you create another PDF.</p>
      <div class="field">
        <span class="field-label" id="txt-paper-label">Paper size</span>
        <div class="choice-grid choice-grid-2" role="radiogroup" aria-labelledby="txt-paper-label">
          <label class="choice">
            <input type="radio" name="paper-size" value="a4" checked>
            <span class="choice-body"><strong>A4</strong><small>210 × 297 mm · common outside North America</small></span>
          </label>
          <label class="choice">
            <input type="radio" name="paper-size" value="letter">
            <span class="choice-body"><strong>US Letter</strong><small>8.5 × 11 in · common in the United States</small></span>
          </label>
        </div>
      </div>
      <div class="settings-grid settings-grid--spaced">
        <div class="field">
          <label for="txt-font-size">Font size</label>
          <select id="txt-font-size" class="select-input" data-font-size>
            <option value="10">10 pt · Compact</option>
            <option value="11">11 pt</option>
            <option value="12" selected>12 pt · Standard</option>
            <option value="14">14 pt · Larger</option>
            <option value="16">16 pt · Large print</option>
            <option value="18">18 pt · Extra large</option>
          </select>
        </div>
        <div class="field">
          <label for="txt-margin">Page margins</label>
          <select id="txt-margin" class="select-input" data-margin>
            <option value="narrow">Narrow · 0.5 in (12.7 mm)</option>
            <option value="normal" selected>Normal · 0.75 in (19 mm)</option>
            <option value="wide">Wide · 1 in (25.4 mm)</option>
          </select>
        </div>
      </div>
      <div class="pdf-extra-options">
        <label class="checkbox-row"><input type="checkbox" data-page-numbers checked><span>Add page numbers (<code>Page 1 of N</code>) at the bottom of each page</span></label>
      </div>
    </fieldset>
    <div class="action-row" data-action-row>
      <button type="button" class="btn btn-primary btn-lg" data-convert disabled>${icon('file-output', 'icon icon--sm')} Generate PDF</button>
      <button type="button" class="btn btn-secondary btn-lg" data-cancel hidden>Cancel</button>
    </div>
    ${feedbackPanels()}
    <div class="result-panel" data-result hidden>
      <div class="result-head">
        <span class="result-icon">${icon('check-circle')}</span>
        <div>
          <h3 tabindex="-1" data-result-heading>Your PDF is ready</h3>
          <p data-result-summary></p>
        </div>
      </div>
      <div class="result-actions">
        <a class="btn btn-success btn-lg" data-download href="#" download>${icon('download', 'icon icon--sm')} Download PDF</a>
        <button type="button" class="btn btn-secondary btn-lg" data-create-another>${icon('refresh', 'icon icon--sm')} Create another PDF</button>
      </div>
    </div>
  </div>`;
}

export function renderWebpWorkspace() {
  return `<div class="workspace-card" data-webp-converter>
    ${workspaceTop(['1. Add image', '2. Adjust quality', '3. Convert &amp; download'])}
    ${dropzone({
      id: 'webp-file',
      accept: '.jpg,.jpeg,.png,image/jpeg,image/png',
      title: 'Drag and drop a JPG or PNG image here',
      hint: 'or choose an image from your device',
      meta: 'JPG or PNG only · PNG transparency is preserved',
      help: 'Your image is decoded and converted inside this browser tab. Nothing is uploaded to a server.',
    })}
    ${fileCard('image')}
    <div class="notice notice-warning" data-warning hidden></div>
    <div data-preview hidden>
      <div class="preview-grid preview-grid--single" data-preview-grid>
        <figure class="preview-frame">
          <div class="preview-media"><img data-original-preview alt=""></div>
          <figcaption data-original-caption>Original image</figcaption>
        </figure>
        <figure class="preview-frame preview-frame--result" data-result-preview hidden>
          <div class="preview-media"><img data-webp-preview alt=""></div>
          <figcaption data-result-caption>Converted WebP image</figcaption>
        </figure>
      </div>
    </div>
    <fieldset class="settings-group">
      <legend>WebP quality</legend>
      <p class="settings-help">Higher quality keeps more detail and creates a larger file. 80% is a good balance for most photos.</p>
      <div class="quality-header">
        <label for="webp-quality">Output quality</label>
        <output class="quality-value" for="webp-quality" data-quality-value>80%</output>
      </div>
      <input class="range-slider" id="webp-quality" type="range" min="10" max="100" step="5" value="80" data-quality aria-describedby="webp-quality-hint">
      <div class="range-scale" aria-hidden="true"><span>10 · Smaller</span><span>55 · Balanced</span><span>100 · Best quality</span></div>
      <p class="estimate-line" id="webp-quality-hint" data-quality-hint>Recommended balance of visual quality and file size for most photos.</p>
    </fieldset>
    <div class="action-row" data-action-row>
      <button type="button" class="btn btn-primary btn-lg" data-convert disabled>${icon('zap', 'icon icon--sm')} Convert to WebP</button>
      <button type="button" class="btn btn-secondary btn-lg" data-cancel hidden>Cancel</button>
    </div>
    ${feedbackPanels()}
    <div class="result-panel" data-result hidden>
      <div class="result-head">
        <span class="result-icon">${icon('check-circle')}</span>
        <div>
          <h3 tabindex="-1" data-result-heading>Your WebP image is ready</h3>
          <p data-result-summary></p>
        </div>
      </div>
      <div class="result-actions">
        <a class="btn btn-success btn-lg" data-download href="#" download>${icon('download', 'icon icon--sm')} Download WebP</a>
        <button type="button" class="btn btn-secondary btn-lg" data-convert-another>${icon('refresh', 'icon icon--sm')} Convert another image</button>
      </div>
    </div>
  </div>`;
}

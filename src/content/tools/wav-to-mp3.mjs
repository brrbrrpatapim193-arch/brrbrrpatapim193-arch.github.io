export default {
  lead: 'Turn large WAV recordings into smaller MP3 files right in your browser. Check your audio details, choose a bitrate, and download the MP3 without uploading anything.',
  howToTitle: 'How to convert WAV to MP3',
  steps: [
    {
      title: 'Add your WAV recording.',
      text: 'Drag and drop the file onto the box above or select <strong>Browse files</strong>. The converter reads the WAV header and shows the duration, sample rate, channels, bit depth, and format.',
    },
    {
      title: 'Check the file details and size estimate.',
      text: 'The estimated MP3 size updates as you change the bitrate, so you can compare options before converting.',
    },
    {
      title: 'Pick a bitrate.',
      text: '<strong>128 kbps</strong> fits interviews and lectures, <strong>192 kbps</strong> is a balanced default for music, and <strong>256–320 kbps</strong> suits high-quality sources. Mono WAV files are kept mono automatically.',
    },
    {
      title: 'Select <em>Convert to MP3</em>.',
      text: 'The first conversion downloads the audio engine (about 32 MB), so it can take a few seconds to start. Progress and a cancel button are shown while it works.',
    },
    {
      title: 'Preview and download.',
      text: 'Play the MP3, then select <strong>Download MP3</strong>. Use <strong>Convert another file</strong> to process another recording without reloading the page.',
    },
  ],
  bodyHtml: `
<section class="content-block" id="file-details">
  <h2>What the WAV file details mean</h2>
  <p>WAV files are uncompressed, so their headers tell us a lot about the recording before conversion starts. Here is what the file card shows:</p>
  <div class="info-grid">
    <div class="info-card">
      <h3>Duration</h3>
      <p>Calculated from the size of the audio data and its byte rate. It tells you how long the MP3 will be and drives the estimated output size.</p>
    </div>
    <div class="info-card">
      <h3>Sample rate</h3>
      <p>How many audio samples are captured per second. 44.1 kHz and 48 kHz are encoded as-is. Other sample rates — including 8 kHz, 22.05 kHz, and 32 kHz — are resampled to 44.1 kHz during conversion so every bitrate option is encoded at the quality you selected.</p>
    </div>
    <div class="info-card">
      <h3>Channels</h3>
      <p><strong>Mono</strong> recordings stay mono, which is efficient for speech. <strong>Stereo</strong> stays stereo. Recordings with more than two channels are downmixed to stereo because MP3 supports at most two channels.</p>
    </div>
    <div class="info-card">
      <h3>Bit depth and format</h3>
      <p>Most WAVs are 16-bit or 24-bit PCM. IEEE float and WAVE_FORMAT_EXTENSIBLE files are also supported by the bundled FFmpeg build.</p>
    </div>
  </div>
</section>

<section class="content-block" id="bitrate-guide">
  <h2>Choosing an MP3 bitrate for your recording</h2>
  <p>Because WAV is lossless, the bitrate you choose directly controls how much of the original quality survives. These estimates use a 4-minute, CD-quality stereo WAV (44.1 kHz, 16-bit) of about 40.4 MB as the starting point.</p>
  <div class="table-wrap">
    <table class="data-table">
      <caption>Approximate results for a 4-minute WAV (~40.4 MB)</caption>
      <thead>
        <tr><th scope="col">Bitrate</th><th scope="col">Best for</th><th scope="col">MP3 per minute</th><th scope="col">4-minute MP3</th><th scope="col">Smaller by</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>96 kbps</strong></td><td>Voice notes and spoken reminders</td><td>~0.7 MB</td><td>~2.7 MB</td><td>~93%</td></tr>
        <tr><td><strong>128 kbps</strong></td><td>Interviews, lectures, podcasts</td><td>~0.9 MB</td><td>~3.7 MB</td><td>~91%</td></tr>
        <tr><td><strong>192 kbps</strong> (default)</td><td>Music and general listening</td><td>~1.4 MB</td><td>~5.5 MB</td><td>~86%</td></tr>
        <tr><td><strong>256 kbps</strong></td><td>Detailed music recordings</td><td>~1.8 MB</td><td>~7.3 MB</td><td>~82%</td></tr>
        <tr><td><strong>320 kbps</strong></td><td>Highest MP3 quality</td><td>~2.3 MB</td><td>~9.2 MB</td><td>~77%</td></tr>
      </tbody>
    </table>
  </div>
  <div class="callout callout--tip">
    <p><strong>Keep the WAV.</strong> MP3 is lossy: once the WAV is compressed, the discarded detail cannot be restored. Archive the original WAV if you might edit or remaster the recording later, and use the MP3 for listening, sharing, or publishing.</p>
  </div>
</section>

<section class="content-block" id="worked-example">
  <h2>Worked example: a 30-minute interview</h2>
  <p>A 30-minute interview recorded in stereo at 44.1 kHz and 16-bit is about <strong>303 MB</strong> as a WAV file. Converted at 128 kbps, the MP3 is about <strong>27.5 MB</strong> — roughly 91% smaller and easy to send or publish. At 192 kbps the same interview becomes about <strong>41.2 MB</strong>.</p>
  <p>If the source is mono, the converter keeps it mono, which gives the encoder more bits per channel at the same bitrate. Surround recordings are downmixed to stereo so they play correctly in every MP3 player.</p>
  <p>For a deeper explanation of how bitrate numbers translate into size and perceived quality, read <a href="{{base}}guides/how-mp3-bitrate-affects-file-size/">How MP3 bitrate affects file size and sound quality</a>.</p>
</section>

<section class="content-block" id="supported-limitations">
  <h2>Supported WAV files and limitations</h2>
  <div class="info-grid">
    <div class="info-card">
      <h3>Supported inputs</h3>
      <ul>
        <li>RIFF/WAVE files with PCM (8, 16, 24, or 32-bit), IEEE float, or WAVE_FORMAT_EXTENSIBLE audio.</li>
        <li>Mono, stereo, and multichannel recordings — multichannel audio is downmixed to stereo.</li>
        <li>Common sample rates including 8 kHz to 96 kHz; sample rates other than 44.1 kHz and 48 kHz are resampled to 44.1 kHz so all bitrate choices encode accurately.</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Not supported</h3>
      <ul>
        <li>Non-WAV files renamed to <code>.wav</code>, or files with a missing or damaged RIFF/WAVE header.</li>
        <li>WAV variants using audio codecs the bundled FFmpeg build cannot decode.</li>
        <li>Trimming, normalization, or editing — do those in an audio editor first.</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Speed and memory</h3>
      <ul>
        <li>WAV files are uncompressed and use a lot of memory. Files above 100 MB show a warning before you convert.</li>
        <li>Conversion is single-threaded and runs on your device, so speed depends on your processor, free memory, and recording length. It is not instant.</li>
        <li>If a long recording fails, close other tabs, convert a shorter segment, or use a computer with more RAM.</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Privacy and browser support</h3>
      <ul>
        <li>Your WAV, its filename, and the MP3 stay on your device. Nothing is uploaded.</li>
        <li>Works in current versions of Chrome, Edge, Firefox, and Safari with WebAssembly enabled.</li>
        <li>The shared audio engine is loaded only on this page when you start a conversion, never on unrelated pages.</li>
      </ul>
    </div>
  </div>
</section>

<section class="content-block" id="common-problems">
  <h2>Common conversion problems</h2>
  <h3>The file is rejected as not a valid WAV</h3>
  <p>The converter checks for a RIFF/WAVE header. Files ending in <code>.wav</code> that are actually MP3s, Ogg recordings, or damaged downloads are rejected with a clear message. Check the file in a media player or re-export it from your recording software.</p>
  <h3>The conversion is slow or fails on a long recording</h3>
  <p>Long WAV files take a lot of memory before compression even begins. Close other tabs, try a shorter segment, or move to a desktop or laptop with more free memory. Progress is shown throughout, and you can cancel safely.</p>
  <h3>Why does the first conversion take longer?</h3>
  <p>The audio engine (about 32 MB) is downloaded the first time you convert on this page. Later conversions in the same page session reuse the loaded engine. Reloading or closing the page releases it from memory.</p>
</section>`,
  faqs: [
    {
      question: 'Is the WAV to MP3 converter free?',
      answer:
        'Yes. FileFlow Tools is free to use with no account, watermark, or software installation. The conversion runs entirely in your browser.',
    },
    {
      question: 'Is my recording uploaded to a server?',
      answer:
        'No. Your WAV file is read and converted in this browser tab with FFmpeg.wasm. The audio, its filename, and the resulting MP3 never leave your device.',
    },
    {
      question: 'Does converting WAV to MP3 reduce quality?',
      answer:
        'Yes, MP3 is a lossy format. At 192 kbps most people find music sounds very close to the original, while 128 kbps is usually enough for speech. Keep your original WAV if you may need the uncompressed audio later.',
    },
    {
      question: 'Which bitrate should I use for speech or music?',
      answer:
        'Use 96 kbps for simple voice notes, 128 kbps for interviews and lectures, 192 kbps for general music, and 256–320 kbps for detailed music or high-quality archival MP3s.',
    },
    {
      question: 'Why is my 30-minute WAV conversion slow?',
      answer:
        'Uncompressed audio takes a lot of memory, and the conversion engine is single-threaded. Speed depends on your device and available RAM. Close other tabs, try a shorter segment, or use a computer with more free memory.',
    },
    {
      question: 'Why is my WAV file rejected?',
      answer:
        "The file does not have a readable RIFF/WAVE header, is incomplete, or uses an audio format the bundled FFmpeg build cannot decode. Re-export it as standard PCM WAV from your recording app and try again.",
    },
    {
      question: 'Does the converter keep mono or stereo?',
      answer:
        'Mono WAV files stay mono, stereo files stay stereo, and recordings with more than two channels are downmixed to stereo. Sample rates other than 44.1 kHz and 48 kHz are resampled to 44.1 kHz so the chosen bitrate is encoded accurately.',
    },
    {
      question: 'Can I extract audio from a video instead?',
      answer:
        'Yes. Use the MP4 to MP3 converter to pull the first audio track out of an MP4 video in the same private, browser-based way.',
    },
  ],
};

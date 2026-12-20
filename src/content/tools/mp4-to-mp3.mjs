export default {
  lead: 'Convert an MP4 video into an MP3 audio file right here in your browser. Choose your bitrate, extract the sound, and download the result — your video never leaves your device.',
  howToTitle: 'How to convert MP4 to MP3',
  steps: [
    {
      title: 'Add your MP4 video.',
      text: 'Drag and drop the file onto the box above or select <strong>Browse files</strong>. The file name, size, and duration appear once your browser reads the video metadata.',
    },
    {
      title: 'Choose an audio bitrate.',
      text: '<strong>192 kbps</strong> is a balanced default for mixed video and music. Pick <strong>128 kbps</strong> for speech or <strong>320 kbps</strong> for maximum MP3 quality. The estimated MP3 size updates as you choose.',
    },
    {
      title: 'Select <em>Convert to MP3</em>.',
      text: 'The first conversion loads the audio engine (about 32 MB), so it can take a few seconds to start. Progress is shown for loading and encoding, and you can cancel at any time.',
    },
    {
      title: 'Preview and download.',
      text: 'Listen to the MP3 with the built-in player, then select <strong>Download MP3</strong>. Use <strong>Convert another file</strong> to convert again without refreshing the page.',
    },
  ],
  bodyHtml: `
<section class="content-block" id="audio-quality">
  <h2>Audio quality and estimated file size</h2>
  <p>MP3 is a lossy format, so the bitrate you choose controls how much audio detail is kept. Higher bitrates sound fuller on music and complex recordings, but they also create larger files. The estimates below assume a constant bitrate and include a small allowance for typical MP3 overhead.</p>
  <div class="table-wrap">
    <table class="data-table">
      <caption>Approximate MP3 sizes for an MP4 soundtrack (1 MB = 1,024 KB)</caption>
      <thead>
        <tr><th scope="col">Bitrate</th><th scope="col">Best for</th><th scope="col">Approx. per minute</th><th scope="col">Approx. 4-minute video</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>96 kbps</strong></td><td>Voice recordings, small files</td><td>~0.7 MB</td><td>~2.7 MB</td></tr>
        <tr><td><strong>128 kbps</strong></td><td>Speech, lectures, podcasts</td><td>~0.9 MB</td><td>~3.7 MB</td></tr>
        <tr><td><strong>192 kbps</strong> (default)</td><td>General music and video sound</td><td>~1.4 MB</td><td>~5.5 MB</td></tr>
        <tr><td><strong>256 kbps</strong></td><td>High-quality music</td><td>~1.8 MB</td><td>~7.3 MB</td></tr>
        <tr><td><strong>320 kbps</strong></td><td>Maximum MP3 quality</td><td>~2.3 MB</td><td>~9.2 MB</td></tr>
      </tbody>
    </table>
  </div>
  <div class="callout callout--tip">
    <p><strong>Match the output to the source.</strong> If the MP4's audio track is already a low-bitrate voice recording, encoding it at 320 kbps mostly adds file size. Choose a higher bitrate when the original soundtrack is high quality and you plan to listen carefully or keep the MP3 long-term.</p>
  </div>
</section>

<section class="content-block" id="worked-example">
  <h2>Worked example: a 4-minute MP4 video</h2>
  <p>Suppose you have a 4-minute, 1080p MP4 of a presentation or music video. The picture might make the file 150 MB or more, while the audio is a single AAC track. After conversion, the video track is discarded and the MP3 size depends almost entirely on duration and bitrate:</p>
  <div class="info-grid">
    <div class="info-card info-card--soft">
      <h3>128 kbps · spoken word</h3>
      <p>A 4-minute lecture or interview becomes roughly <strong>3.7 MB</strong>. Speech stays clear and the file is easy to email or keep on a phone.</p>
    </div>
    <div class="info-card info-card--soft">
      <h3>192 kbps · balanced default</h3>
      <p>The same 4 minutes becomes roughly <strong>5.5 MB</strong>, with extra room for music, background noise, and mixed content.</p>
    </div>
    <div class="info-card info-card--soft">
      <h3>320 kbps · maximum quality</h3>
      <p>The MP3 grows to roughly <strong>9.2 MB</strong>. This is the best choice only when the original audio is already high quality.</p>
    </div>
  </div>
  <p>Resolution does not change the MP3 size: a 720p and a 4K recording of the same length and audio quality produce nearly identical MP3 files once the video is removed.</p>
</section>

<section class="content-block" id="supported-limitations">
  <h2>Supported inputs and limitations</h2>
  <div class="info-grid">
    <div class="info-card">
      <h3>Supported inputs</h3>
      <ul>
        <li>MP4 files with common audio tracks such as AAC or MP3.</li>
        <li>MP4 videos of any resolution; the picture is discarded.</li>
        <li>Files with one or more audio tracks — the <strong>first</strong> track is extracted.</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Not supported</h3>
      <ul>
        <li>Videos with no audio track — you'll see a clear explanation.</li>
        <li>Other containers such as MOV, MKV, WebM, or AVI.</li>
        <li>DRM-protected videos or files whose audio codec the bundled FFmpeg build cannot decode.</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Speed and memory</h3>
      <ul>
        <li>Conversion runs on your device with a single-threaded WebAssembly engine, so speed depends on your processor, available memory, and video length. It is not instant.</li>
        <li>Files above 150 MB show a memory warning. Browser tabs have memory limits, so a very large video may fail even if your disk has free space.</li>
        <li>There is no fixed server-side size limit because nothing is uploaded; the practical limit is your device's memory.</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Privacy and browser support</h3>
      <ul>
        <li>Your MP4, its filename, and the MP3 are never sent to a server. Only the page and engine files are downloaded.</li>
        <li>Works in current versions of Chrome, Edge, Firefox, and Safari with WebAssembly enabled.</li>
        <li>Only one audio track is exported. Subtitles, chapters, and video are not copied.</li>
      </ul>
    </div>
  </div>
</section>

<section class="content-block" id="common-problems">
  <h2>Common conversion problems</h2>
  <h3>The video has no audio track</h3>
  <p>Silent screen recordings, muted exports, and some animation renders contain no sound stream. The converter stops with a message explaining that there is nothing to extract. Check the original in a video player first; if it really is silent, there is no audio to convert.</p>
  <h3>The conversion fails or the tab runs out of memory</h3>
  <p>Large or very long videos need several times their size in memory while FFmpeg runs. Close other tabs, try a shorter clip, or switch to a computer with more free RAM. The warning shown above the settings flags files above 150 MB before you start.</p>
  <h3>The file is rejected or won't convert</h3>
  <p>Make sure the file is a real MP4, not a renamed MKV or MOV. If the MP4 is damaged, incomplete, or uses an audio codec that the bundled FFmpeg build does not include, the converter shows an error with a suggestion. Re-exporting the video with AAC audio usually resolves codec issues.</p>
  <h3>Why did the first conversion take longer?</h3>
  <p>The audio engine is loaded the first time you convert on this page. Later conversions reuse the loaded engine and start faster. Reloading or closing the page releases it from memory.</p>
</section>`,
  faqs: [
    {
      question: 'Is this MP4 to MP3 converter free?',
      answer:
        'Yes. FileFlow Tools is free to use with no account, watermark, or software installation. Guide articles show ads from Google AdSense to support hosting, but converter controls stay separate from advertising.',
    },
    {
      question: 'Are my video and audio uploaded anywhere?',
      answer:
        'No. Your MP4 is read and converted inside this browser tab using FFmpeg.wasm. The video, its filename, and the resulting MP3 never leave your device. The page only downloads the converter engine from this site.',
    },
    {
      question: 'Which bitrate should I choose?',
      answer:
        '192 kbps is a good default for mixed video and music. Choose 128 kbps for speech or 96 kbps for small voice recordings, and 256–320 kbps when the original audio is high quality.',
    },
    {
      question: "Why do I get a 'no audio track' message?",
      answer:
        "The MP4 does not contain an audio stream the converter can find. Silent screen recordings, muted exports, and animation renders often have no sound. Check the original in a player; if it plays sound, try re-exporting it as MP4 with AAC audio.",
    },
    {
      question: 'How long does conversion take?',
      answer:
        "It depends on your device and the length of the video, not on upload speed. A short clip usually finishes quickly once the roughly 32 MB engine has loaded for the first time. Long recordings can take minutes on a phone or older computer. Progress and a cancel button are always shown.",
    },
    {
      question: 'Can I convert a video with more than one audio track?',
      answer:
        'The converter extracts the first audio track. Additional language or commentary tracks are not included in the MP3.',
    },
    {
      question: 'Why is there a warning on large files?',
      answer:
        "Browsers limit how much memory a tab can use. Large MP4s can need several times their size in memory during conversion, so files above 150 MB show a warning. If conversion fails, try a shorter clip or a device with more free RAM.",
    },
  ],
};

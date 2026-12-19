export default `
<p>Extracting the audio from an MP4 is one of the most common conversion jobs: you have a recorded lecture, a screen recording, a rehearsal video, or a clip you want to listen to like a podcast. Turning it into an MP3 strips away the video track and gives you a much smaller file that plays on almost anything.</p>
<p>This guide walks through doing that in your browser with <a href="{{base}}mp4-to-mp3/">FileFlow Tools' MP4 to MP3 converter</a>, explains which bitrate to pick, and covers the problems people run into most often.</p>

<h2 id="what-you-need">What you need before you start</h2>
<ul>
  <li><strong>An MP4 file with an audio track.</strong> Silent screen recordings and GIF-style MP4s have no sound to extract.</li>
  <li><strong>A current browser</strong> such as Chrome, Edge, Firefox, or Safari with WebAssembly support.</li>
  <li><strong>Enough free memory on your device.</strong> The conversion happens on your computer or phone, so the browser needs room for the video, the MP3, and the conversion engine.</li>
</ul>
<p>The first conversion on a page loads the audio engine, which is about 32 MB. That one-time download can take a few seconds on a slower connection. After that, converting another file on the same page reuses the loaded engine and starts much faster.</p>

<h2 id="steps">Step-by-step: convert MP4 to MP3 in your browser</h2>
<ol class="steps-list">
  <li><strong>Open the <a href="{{base}}mp4-to-mp3/">MP4 to MP3 converter</a>.</strong> No account or sign-up is needed.</li>
  <li><strong>Add your video.</strong> Drag the MP4 onto the upload box or select <em>Browse files</em>. The file name, size, and duration appear once the browser reads the video metadata.</li>
  <li><strong>Choose a bitrate.</strong> Start with <strong>192 kbps</strong> unless you have a specific reason to go lower or higher. The page shows an estimated MP3 size based on your video's duration.</li>
  <li><strong>Select <em>Convert to MP3</em>.</strong> The progress bar shows loading while the engine starts, then tracks encoding progress. You can cancel at any point.</li>
  <li><strong>Preview and download.</strong> When the MP3 is ready, play it with the built-in audio player, then select <em>Download MP3</em>. Use <em>Convert another file</em> to repeat without refreshing the page.</li>
</ol>

<h2 id="choose-bitrate">Which bitrate should you choose?</h2>
<p>Bitrate is how much data MP3 spends per second of audio. Higher bitrates keep more detail and create larger files. The table below uses approximate sizes; actual files vary slightly because of tags and encoder framing.</p>
<div class="table-wrap">
  <table class="data-table">
    <caption>Approximate MP3 size by bitrate (1 MB = 1,024 KB)</caption>
    <thead>
      <tr><th scope="col">Bitrate</th><th scope="col">Best for</th><th scope="col">Per minute</th><th scope="col">4-minute video</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>96 kbps</strong></td><td>Voice notes, simple speech, smallest files</td><td>~0.7 MB</td><td>~2.7 MB</td></tr>
      <tr><td><strong>128 kbps</strong></td><td>Podcasts, lectures, spoken-word recordings</td><td>~0.9 MB</td><td>~3.7 MB</td></tr>
      <tr><td><strong>192 kbps</strong> (default)</td><td>General music and video sound</td><td>~1.4 MB</td><td>~5.5 MB</td></tr>
      <tr><td><strong>256 kbps</strong></td><td>High-quality music listening</td><td>~1.8 MB</td><td>~7.3 MB</td></tr>
      <tr><td><strong>320 kbps</strong></td><td>Maximum MP3 quality</td><td>~2.3 MB</td><td>~9.2 MB</td></tr>
    </tbody>
  </table>
</div>
<div class="callout callout--tip">
  <p><strong>Rule of thumb:</strong> pick 128 kbps for speech, 192 kbps for mixed video and music, and 256–320 kbps only when the original audio is already high quality and you plan to listen carefully or keep the file long-term.</p>
</div>

<h2 id="worked-example">Worked example: a 4-minute video</h2>
<p>Suppose you recorded a 4-minute, 1080p MP4 of a presentation. The video track might be 180 MB, while the audio is a 128 kbps AAC track. When you convert it to MP3:</p>
<ul>
  <li>At <strong>128 kbps</strong>, the MP3 is about <strong>3.7 MB</strong> — roughly the same amount of audio data as the original.</li>
  <li>At <strong>192 kbps</strong>, it is about <strong>5.5 MB</strong> and gives the encoder a little more room for music and background noise.</li>
  <li>At <strong>320 kbps</strong>, it is about <strong>9.2 MB</strong>. That is the largest MP3 option, but it cannot recover detail that was never in the 128 kbps source.</li>
</ul>
<p>Notice that the video resolution does not change the MP3 size. Once the picture is discarded, only the duration and chosen bitrate matter. That is why a 4K recording and a 720p recording of the same length produce MP3s of almost identical size.</p>

<h2 id="troubleshooting">Troubleshooting common problems</h2>
<h3>The video has no audio track</h3>
<p>Some MP4s are completely silent: screen recordings made with the microphone muted, animations exported without sound, or clips where the audio was removed. FFmpeg reports that no audio stream matches, and the converter shows a clear message instead of creating an empty MP3. If you expected sound, check the original in a video player first.</p>

<h3>The conversion is slow or stops on a large file</h3>
<p>Browser conversion uses your device's CPU and memory. A long 1080p recording can take a while, and files above 150 MB trigger a memory warning. If a large file fails, try a shorter clip, close other tabs, or use a desktop or laptop rather than an older phone. See <a href="{{base}}guides/how-mp3-bitrate-affects-file-size/">how MP3 bitrate affects file size</a> if you are unsure which setting to use.</p>

<h3>The MP3 sounds wrong or will not play</h3>
<p>Make sure the download finished before opening the file. If the MP3 plays but sounds quiet or distorted, compare it with the original video: the source audio may already be clipped or unusually encoded. Try another bitrate to rule out an encoder quirk.</p>

<h3>Nothing happens when I choose a file</h3>
<p>The tool accepts MP4 files. Files ending in .mkv, .mov, .webm, or .avi are different containers and are rejected with a message. Renaming a file's extension does not change its actual format. Re-export or record the video as MP4, then try again.</p>

<h3>I have an MP4 with several audio tracks</h3>
<p>The converter extracts the first audio track. Language tracks, commentary tracks, subtitles, and chapters are not copied into the MP3.</p>

<h2 id="privacy">Why convert in the browser?</h2>
<p>Cloud converters ask you to upload your video before they can process it. That is slow for large files and means a copy of your recording sits on someone else's server, at least temporarily. FileFlow Tools runs FFmpeg.wasm inside your browser tab, so the video, the audio, and the resulting MP3 stay on your device. The only network requests are the page itself and the conversion engine files from this site. The trade-off is speed: your device does the work, so a fast desktop will finish sooner than an older phone. For most recordings under an hour, that is a fair exchange.</p>
<p>Ready to try it? Open the <a href="{{base}}mp4-to-mp3/">MP4 to MP3 converter</a>, or read about <a href="{{base}}guides/how-to-convert-wav-to-mp3/">converting WAV recordings to MP3</a> next.</p>
`;

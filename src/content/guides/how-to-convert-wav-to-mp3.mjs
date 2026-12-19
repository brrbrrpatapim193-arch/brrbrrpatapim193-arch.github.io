export default `
<p>WAV is the format recording software reaches for when quality matters: it stores the audio samples exactly as they were captured, without compression. That is wonderful for editing and archiving, and terrible for sharing. A few minutes of stereo WAV can be tens of megabytes, while the same recording as an MP3 is a small fraction of the size.</p>
<p>This guide shows how to convert WAV to MP3 privately in your browser with <a href="{{base}}wav-to-mp3/">FileFlow Tools' WAV to MP3 converter</a>, how to choose a bitrate for different recordings, and what to check if something goes wrong.</p>

<h2 id="why-wav-is-large">Why WAV files are so large</h2>
<p>A standard CD-quality WAV file stores 44,100 samples per second for each channel, and each sample takes 16 bits (2 bytes). For stereo audio that is:</p>
<div class="callout">
  <p><strong>44,100 samples × 2 bytes × 2 channels = 176,400 bytes per second</strong>, or about 10.1 MB per minute and 40.4 MB for a 4-minute song.</p>
</div>
<p>Raising the sample rate to 48 kHz or the bit depth to 24 bits makes the file even larger. None of that information is thrown away until you encode to a format like MP3, which uses psychoacoustic compression to shrink the audio dramatically.</p>

<h2 id="steps">Step-by-step: convert WAV to MP3</h2>
<ol class="steps-list">
  <li><strong>Open the <a href="{{base}}wav-to-mp3/">WAV to MP3 converter</a>.</strong></li>
  <li><strong>Add your WAV file.</strong> Drag it onto the drop zone or select <em>Browse files</em>. The converter reads the WAV header and shows the duration, sample rate, channel layout, bit depth, and format.</li>
  <li><strong>Check the file details and estimated MP3 size.</strong> The estimate updates as you change the bitrate.</li>
  <li><strong>Pick a bitrate.</strong> 128 kbps is a good fit for speech; 192 kbps is a balanced default for music and general recordings; 256–320 kbps are for high-quality sources.</li>
  <li><strong>Select <em>Convert to MP3</em>.</strong> The first conversion loads the engine (about 32 MB). You can cancel at any time.</li>
  <li><strong>Preview and download.</strong> Play the result, then choose <em>Download MP3</em>. Use <em>Convert another file</em> to process another recording without reloading.</li>
</ol>

<h2 id="file-details">What the file details tell you</h2>
<ul>
  <li><strong>Duration</strong> is calculated from the amount of audio data and the byte rate. It tells you how long the MP3 will be and drives the size estimate.</li>
  <li><strong>Sample rate</strong> is how many samples are captured per second. 44.1 kHz and 48 kHz are typical and are encoded as-is. Other sample rates — 8 kHz, 22.05 kHz, 32 kHz, 96 kHz, and so on — are resampled to 44.1 kHz during conversion so every bitrate choice is encoded accurately.</li>
  <li><strong>Channels</strong> — mono or stereo. The converter keeps mono WAV files mono (more efficient for speech) and downmixes recordings with more than two channels to stereo, because the MP3 format supports at most two channels.</li>
  <li><strong>Bit depth and format</strong> — most WAVs are 16-bit or 24-bit PCM. IEEE float and WAVE_FORMAT_EXTENSIBLE files are also supported by the bundled FFmpeg build.</li>
</ul>

<h2 id="bitrate-guide">Choosing a bitrate for your recording</h2>
<p>WAV gives you a lossless source, so the MP3 bitrate you choose directly controls how much of that quality survives. Here is how the sizes compare for a 4-minute, CD-quality stereo WAV of about 40.4 MB:</p>
<div class="table-wrap">
  <table class="data-table">
    <caption>4-minute stereo WAV (~40.4 MB) converted to MP3 at different bitrates</caption>
    <thead>
      <tr><th scope="col">Bitrate</th><th scope="col">Approx. MP3 size</th><th scope="col">Smaller than WAV by</th><th scope="col">Best for</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>96 kbps</strong></td><td>~2.7 MB</td><td>~93%</td><td>Voice notes and spoken reminders</td></tr>
      <tr><td><strong>128 kbps</strong></td><td>~3.7 MB</td><td>~91%</td><td>Interviews, lectures, podcasts</td></tr>
      <tr><td><strong>192 kbps</strong></td><td>~5.5 MB</td><td>~86%</td><td>Music and general listening</td></tr>
      <tr><td><strong>256 kbps</strong></td><td>~7.3 MB</td><td>~82%</td><td>Detailed music recordings</td></tr>
      <tr><td><strong>320 kbps</strong></td><td>~9.2 MB</td><td>~77%</td><td>Highest MP3 quality</td></tr>
    </tbody>
  </table>
</div>
<div class="callout callout--tip">
  <p><strong>Keep the WAV.</strong> MP3 is a lossy format. Once the WAV is compressed, the discarded detail cannot be restored. Archive the original WAV if you might edit or remaster the recording later, and use the MP3 for listening, sharing, or publishing.</p>
</div>

<h2 id="worked-example">Worked example: a 30-minute interview</h2>
<p>A 30-minute interview recorded in stereo at 44.1 kHz, 16-bit is about <strong>303 MB</strong> as a WAV file. Converted at 128 kbps, the MP3 is about <strong>27.5 MB</strong> — roughly 91% smaller and easy to send by email or upload to a podcast host. At 192 kbps the same interview becomes about <strong>41.2 MB</strong>. If the recording is mono, FileFlow Tools keeps it mono, which can preserve more quality per channel at the same bitrate.</p>
<p>For more detail on how bitrate numbers translate into size, see <a href="{{base}}guides/how-mp3-bitrate-affects-file-size/">How MP3 bitrate affects file size and sound quality</a>.</p>

<h2 id="tips">Tips for better-sounding MP3s</h2>
<ul>
  <li><strong>Trim and tidy the WAV first.</strong> Remove long silences, count-ins, or mistakes in an audio editor before converting. Every minute you cut is a minute you do not have to compress or store.</li>
  <li><strong>Do not stack lossy conversions.</strong> Converting a WAV to MP3, then editing and re-encoding the MP3, loses quality twice. Edit from the WAV whenever possible.</li>
  <li><strong>Use the highest source quality you have.</strong> A 24-bit/96 kHz WAV downsampled to MP3 at 320 kbps will sound excellent, but 192 kbps is already transparent for most listeners and saves a third of the space.</li>
  <li><strong>Normalize loudness before converting if needed.</strong> The converter does not change volume, so fix very quiet or clipped recordings in your editor first.</li>
</ul>

<h2 id="troubleshooting">Troubleshooting</h2>
<h3>The file is rejected as not a valid WAV</h3>
<p>The converter checks for a RIFF/WAVE header. Files ending in .wav that are actually MP3s, Ogg recordings, or damaged downloads are rejected with a clear message. Check the file in a media player, or re-export it from your recording software.</p>

<h3>The conversion is slow or fails on a long recording</h3>
<p>WAV files are uncompressed, so a long recording takes a lot of memory before any compression happens. Files above 100 MB show a warning. If a conversion fails, close other tabs, try a shorter segment, or use a computer with more free RAM. The browser engine is single-threaded, so speed depends on your device's processor.</p>

<h3>There is no sound in the MP3</h3>
<p>Check that the original WAV plays sound and that your system volume is up. If the MP3 is silent while the WAV is not, try another bitrate and check the file in a second player. A WAV with a damaged data chunk may convert to an empty or silent result; re-exporting the recording usually fixes it.</p>

<h3>Why does the first conversion take longer?</h3>
<p>The audio engine is downloaded the first time you convert on a page. Later conversions in the same page session reuse the loaded engine. If you reload or close the page, it is released from memory and loaded again next time.</p>

<h2 id="next-step">Convert your recording now</h2>
<p>Open the <a href="{{base}}wav-to-mp3/">WAV to MP3 converter</a> to turn your recording into an MP3 without uploading it. If your audio is inside a video instead, use the <a href="{{base}}mp4-to-mp3/">MP4 to MP3 converter</a>.</p>
`;

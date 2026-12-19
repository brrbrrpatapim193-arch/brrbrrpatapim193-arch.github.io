export default `
<p>When you convert audio to MP3, the bitrate is the single setting that affects file size the most. It is also the setting people guess at most often. This guide explains what 96, 128, 192, 256, and 320 kbps actually mean, how to estimate the size of an MP3 before you convert, and which number fits different kinds of audio.</p>

<h2 id="what-bitrate-means">What an MP3 bitrate means</h2>
<p>Bitrate is the amount of data used for each second of audio, measured in kilobits per second (kbps). A 192 kbps MP3 uses 192,000 bits per second — about 24,000 bytes per second. The MP3 encoder (LAME, in the case of FileFlow Tools) decides which parts of the sound to keep and which to simplify so the whole stream fits within that budget.</p>
<p>At lower bitrates the encoder has to discard more detail. At higher bitrates it can keep more of the subtle parts of music, such as cymbals, reverb tails, and overlapping instruments. Because the hearing system is more sensitive to some frequencies than others, MP3 does not simply throw away the highest notes; it uses psychoacoustic models to hide the data it removes.</p>
<p>All bitrate options in FileFlow Tools produce <strong>constant bitrate (CBR)</strong> MP3s: the data budget stays fixed from start to finish. That makes file sizes easy to predict. Variable bitrate (VBR) files can be slightly smaller for the same perceived quality, but their size is harder to estimate, which is why CBR is a sensible default for a converter.</p>

<h2 id="size-formula">The file-size formula</h2>
<p>For a constant-bitrate MP3, the audio payload size is:</p>
<div class="callout">
  <p><strong>Size in bytes = duration in seconds × bitrate in kbps × 1,000 ÷ 8</strong></p>
</div>
<p>In more familiar units, and using 1 MB = 1,048,576 bytes (the same units shown by FileFlow Tools):</p>
<div class="callout">
  <p><strong>Megabytes per minute ≈ bitrate in kbps × 0.00715</strong></p>
</div>
<p>ID3 tags, album art, and frame headers add a few kilobytes, so the real file will be slightly larger than the formula predicts. For a 192 kbps MP3, that works out to about 1.37 MB per minute.</p>
<div class="table-wrap">
  <table class="data-table">
    <caption>Approximate MP3 sizes at common constant bitrates (1 MB = 1,048,576 bytes)</caption>
    <thead>
      <tr><th scope="col">Bitrate</th><th scope="col">Per minute</th><th scope="col">4 minutes</th><th scope="col">30 minutes</th><th scope="col">60 minutes</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>96 kbps</strong></td><td>~0.69 MB</td><td>~2.7 MB</td><td>~20.6 MB</td><td>~41.2 MB</td></tr>
      <tr><td><strong>128 kbps</strong></td><td>~0.92 MB</td><td>~3.7 MB</td><td>~27.5 MB</td><td>~54.9 MB</td></tr>
      <tr><td><strong>192 kbps</strong></td><td>~1.37 MB</td><td>~5.5 MB</td><td>~41.2 MB</td><td>~82.4 MB</td></tr>
      <tr><td><strong>256 kbps</strong></td><td>~1.83 MB</td><td>~7.3 MB</td><td>~54.9 MB</td><td>~109.9 MB</td></tr>
      <tr><td><strong>320 kbps</strong></td><td>~2.29 MB</td><td>~9.2 MB</td><td>~68.7 MB</td><td>~137.3 MB</td></tr>
    </tbody>
  </table>
</div>

<h2 id="quality-vs-bitrate">How much does bitrate affect quality?</h2>
<p>The jump from 96 to 128 kbps is noticeable on music, especially cymbals and dense mixes. The jump from 128 to 192 kbps is still audible on critical listening. Above roughly 192–256 kbps, most listeners on ordinary headphones and in noisy rooms struggle to tell the difference between bitrates, even though the files keep growing.</p>
<p>Two factors matter more than the number alone:</p>
<ul>
  <li><strong>The source quality.</strong> Converting a 64 kbps voice memo or a low-bitrate video soundtrack to 320 kbps MP3 cannot restore missing detail. It only makes the file bigger. Match the output bitrate to the quality of the source.</li>
  <li><strong>The content.</strong> Speech is much easier to compress than orchestral music. A mono lecture at 96 kbps can sound clearer than you expect, while a dense rock mix at 96 kbps quickly turns harsh and swishy.</li>
</ul>

<h2 id="recommendations">Practical recommendations by use case</h2>
<div class="table-wrap">
  <table class="data-table">
    <caption>Suggested bitrates for common recordings</caption>
    <thead><tr><th scope="col">Recording</th><th scope="col">Suggested bitrate</th><th scope="col">Why</th></tr></thead>
    <tbody>
      <tr><td>Voice memos and short notes</td><td>96 kbps</td><td>Speech compresses well; small files are easy to share.</td></tr>
      <tr><td>Lectures, interviews, podcasts</td><td>128 kbps</td><td>Clear speech with a comfortable size for long recordings.</td></tr>
      <tr><td>Video soundtracks and general music</td><td>192 kbps</td><td>The balanced default: good detail without excessive size.</td></tr>
      <tr><td>Music you will listen to closely</td><td>256 kbps</td><td>Extra headroom for instruments and quiet passages.</td></tr>
      <tr><td>Maximum compatibility / archival MP3</td><td>320 kbps</td><td>The highest MP3 setting; best when the source is already high quality.</td></tr>
    </tbody>
  </table>
</div>

<h2 id="worked-example">Two worked examples</h2>
<h3>A 3-minute song</h3>
<p>At 192 kbps, the audio payload is 180 seconds × 192,000 ÷ 8 = 4,320,000 bytes, or about <strong>4.1 MB</strong>. At 320 kbps it is 7,200,000 bytes, about <strong>6.9 MB</strong>. The 320 kbps file is 67% larger. If the song came from a streaming service or a video with 128 kbps audio, the smaller file is usually the smarter choice.</p>
<h3>A 45-minute lecture</h3>
<p>At 96 kbps, 45 minutes is roughly <strong>30.9 MB</strong>. At 192 kbps it is roughly <strong>61.8 MB</strong>. For a single speaker with no music, 96–128 kbps saves a lot of space with little practical loss. If the recording includes audience questions or music clips, 128–192 kbps is a safer choice.</p>

<h2 id="try-it">Try different bitrates yourself</h2>
<p>The easiest way to build intuition is to convert the same short clip at two settings and compare. Use the <a href="{{base}}mp4-to-mp3/">MP4 to MP3 converter</a> for video soundtracks or the <a href="{{base}}wav-to-mp3/">WAV to MP3 converter</a> for uncompressed recordings. Both show an estimated output size before you start and let you change bitrate and convert again without reloading the page.</p>
<p>For a step-by-step walkthrough, read <a href="{{base}}guides/how-to-convert-mp4-to-mp3/">How to convert MP4 to MP3</a> or <a href="{{base}}guides/how-to-convert-wav-to-mp3/">How to convert WAV to MP3</a>.</p>
`;

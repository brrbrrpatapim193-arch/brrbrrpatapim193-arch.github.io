import '../main';
import { initAudioConverter } from '../converters/shared/audio-ui';
import { analyzeMp4, MP4_LARGE_FILE_BYTES } from '../converters/mp4-to-mp3/mp4-analyzer';

initAudioConverter({
  inputKind: 'mp4',
  inputName: 'input.mp4',
  extensions: ['.mp4'],
  mimeTypes: ['video/mp4', 'audio/mp4'],
  fileLabel: 'an MP4 video file (.mp4)',
  largeFileBytes: MP4_LARGE_FILE_BYTES,
  bitrateName: 'mp4-bitrate',
  analyzeFile: analyzeMp4,
  loadingLabel: 'Loading the MP4 to MP3 engine…',
  convertingLabel: 'Extracting audio and encoding MP3…',
});

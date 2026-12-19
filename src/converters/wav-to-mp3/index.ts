import { initAudioConverter } from '../shared/audio-ui';
import { analyzeWav, WAV_LARGE_FILE_BYTES } from './wav-analyzer';

initAudioConverter({
  inputKind: 'wav',
  inputName: 'input.wav',
  extensions: ['.wav'],
  mimeTypes: ['audio/wav', 'audio/x-wav', 'audio/wave', 'audio/vnd.wave'],
  fileLabel: 'a WAV audio file (.wav)',
  largeFileBytes: WAV_LARGE_FILE_BYTES,
  bitrateName: 'wav-bitrate',
  analyzeFile: analyzeWav,
  loadingLabel: 'Loading the WAV to MP3 engine…',
  convertingLabel: 'Encoding your WAV recording as MP3…',
});

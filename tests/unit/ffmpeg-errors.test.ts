import { describe, expect, it } from 'vitest';
import { classifyFfmpegError } from '../../src/converters/shared/audio-engine';

describe('classifyFfmpegError', () => {
  it('maps a missing audio stream to a clear MP4 message', () => {
    const error = classifyFfmpegError("Stream map '0:a:0' matches no streams.\nOutput file #0 does not contain any stream", 'mp4');
    expect(error.code).toBe('NO_AUDIO');
    expect(error.message).toMatch(/doesn't contain an audio track/i);
  });

  it('maps invalid input data differently for MP4 and WAV', () => {
    const mp4 = classifyFfmpegError('moov atom not found\nInvalid data found when processing input', 'mp4');
    expect(mp4.code).toBe('INVALID_MEDIA');
    expect(mp4.message).toMatch(/MP4 video/i);

    const wav = classifyFfmpegError('Invalid data found when processing input', 'wav');
    expect(wav.code).toBe('INVALID_MEDIA');
    expect(wav.message).toMatch(/WAV recording/i);
  });

  it('maps memory errors to an out-of-memory hint', () => {
    const error = classifyFfmpegError('Cannot allocate memory', 'mp4');
    expect(error.code).toBe('OUT_OF_MEMORY');
    expect(error.message).toMatch(/ran out of memory/i);
  });

  it('maps encoder failures to an encoder-specific message', () => {
    const error = classifyFfmpegError('Error initializing output stream 0:0 -- Error while opening encoder for output stream #0:0', 'wav');
    expect(error.code).toBe('ENCODER_ERROR');
    expect(error.message).toMatch(/couldn't be encoded as MP3/i);
  });

  it('falls back to a generic conversion failure', () => {
    const error = classifyFfmpegError('something completely unexpected', 'mp4');
    expect(error.code).toBe('CONVERSION_FAILED');
    expect(error.message).toMatch(/Try again/i);
  });
});

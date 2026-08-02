// Port of BACKEND/src/entries/RadioPlayer/RadioPlayerStore.util.ts.
import { makeDebug } from "./debug";

const debug = makeDebug("RadioPlayerStore:util");

export function playAudio(htmlAudioElement: HTMLAudioElement, src: string) {
  debug("Starting audio playback: %s", src);
  htmlAudioElement.src = src;
  htmlAudioElement.load();
  htmlAudioElement.play().catch((error) => {
    debug("Unable to start audio playback: %s", error);
  });
}

export function stopAudio(htmlAudioElement: HTMLAudioElement) {
  debug("Stopping audio playback");
  htmlAudioElement.pause();
  htmlAudioElement.load();
  htmlAudioElement.removeAttribute("src");
}

export async function appendBufferAsync(
  sourceBuffer: SourceBuffer,
  buffer: Uint8Array,
): Promise<void> {
  // TS 5.9 DOM types want ArrayBufferView<ArrayBuffer>; fetch chunks are always
  // plain ArrayBuffer-backed at runtime.
  sourceBuffer.appendBuffer(buffer as unknown as BufferSource);

  if (sourceBuffer.updating) {
    await new Promise((resolve) => {
      sourceBuffer.onupdateend = () => resolve(null);
    });
  }
}

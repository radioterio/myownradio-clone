"use client";

// Track preview singleton (legacy TrackPreviewService, jPlayer replaced by a
// plain HTMLAudioElement per the plan): plays /content/audio/<tid>, toggles on
// the same track, and stopping/starting is exclusive with the radio player.

type Listener = (previewingTid: number | null) => void;

let audio: HTMLAudioElement | null = null;
let currentTid: number | null = null;
let listeners: Listener[] = [];

function emit() {
  for (const listener of listeners) listener(currentTid);
}

function ensureAudio(): HTMLAudioElement {
  if (!audio) {
    audio = document.createElement("audio");
    audio.onended = () => {
      currentTid = null;
      emit();
    };
  }
  return audio;
}

export const preview = {
  /** Toggle preview of a track; returns true when playback started. */
  toggle(tid: number, onStartRadioConflict?: () => void): boolean {
    const el = ensureAudio();
    if (currentTid === tid) {
      preview.stop();
      return false;
    }
    onStartRadioConflict?.();
    el.src = `/content/audio/${tid}`;
    el.load();
    void el.play().catch(() => undefined);
    currentTid = tid;
    emit();
    return true;
  },
  stop() {
    if (!audio) return;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    currentTid = null;
    emit();
  },
  subscribe(listener: Listener): () => void {
    listeners.push(listener);
    listener(currentTid);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  },
};

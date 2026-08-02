"use client";

import { configure, reaction } from "mobx";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { PlayerContext, type Player } from "./context";
import { readFormatCookie, writeFormatCookie } from "./format";
import { Channel, PlayFormat } from "./models";
import { RadioPlayerStore } from "./RadioPlayerStore";

// Legacy src/index.tsx configured MobX strict; enforceActions is the part with
// behavioral relevance.
configure({ enforceActions: "always" });

export function PlayerProvider({ children }: { children: ReactNode }) {
  // The store creates an HTMLAudioElement — client only, after mount.
  const [store, setStore] = useState<RadioPlayerStore | null>(null);
  const [format, setFormat] = useState<PlayFormat>("mp3_128k");

  useEffect(() => {
    setStore(new RadioPlayerStore());
    setFormat(readFormatCookie());
  }, []);

  // body.player-visible while playing (legacy body class binding).
  useEffect(() => {
    if (!store) return;
    const dispose = reaction(
      () => store.isPlaying,
      (playing) => document.body.classList.toggle("player-visible", playing),
      { fireImmediately: true },
    );
    return () => {
      dispose();
      document.body.classList.remove("player-visible");
    };
  }, [store]);

  const player = useMemo<Player | null>(() => {
    if (!store) return null;
    return {
      store,
      format,
      setDefaultFormat: (rawFormat) => {
        const parsed = PlayFormat.safeParse(rawFormat);
        if (!parsed.success) return;
        setFormat(parsed.data);
        writeFormatCookie(parsed.data);
        // Legacy watch on defaults.format: restart playback with the new format.
        const channel = store.playingChannel;
        if (channel) store.play(channel, parsed.data);
      },
      playChannel: (rawChannel, rawFormat) => {
        const channel = Channel.parse(rawChannel);
        const parsedFormat = PlayFormat.parse(rawFormat ?? format);
        store.play(channel, parsedFormat);
      },
      stopChannel: () => store.stop(),
    };
  }, [store, format]);

  return <PlayerContext.Provider value={player}>{children}</PlayerContext.Provider>;
}

"use client";

// Player context: the MobX RadioPlayerStore plus format state (legacy
// $rootScope.defaults) and validated playChannel/stopChannel (legacy AppStore).

import { createContext, useContext } from "react";
import type { RadioPlayerStore } from "./RadioPlayerStore";
import type { PlayFormat } from "./models";

export type Player = {
  store: RadioPlayerStore;
  format: PlayFormat;
  setDefaultFormat: (format: PlayFormat | string) => void;
  /** Validates the raw channel/format with the player's Zod contracts (legacy AppStore.playChannel). */
  playChannel: (rawChannel: unknown, rawFormat?: unknown) => void;
  stopChannel: () => void;
};

export const PlayerContext = createContext<Player | null>(null);

/** Null on the server and until the provider mounts the store. */
export function usePlayerOptional(): Player | null {
  return useContext(PlayerContext);
}

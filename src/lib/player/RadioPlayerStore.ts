// Port of BACKEND/src/entries/RadioPlayer/RadioPlayerStore.ts — the live radio
// engine: MediaSource + fetch with `icy-metadata: 1`, in-browser ICY demuxing,
// a pts-queue matching metadata against audio.currentTime, buffering state, and
// auto-restart on unexpected end. Converted from decorators to makeObservable.

import { action, computed, makeObservable, observable } from "mobx";
import { makeDebug } from "./debug";
import { appendBufferAsync, playAudio, stopAudio } from "./RadioPlayerStore.util";
import { makeIcyDemuxedStream, streamAsyncIterator } from "./IcyDemuxer.utils";
import { decodeIcyMetadata, type Channel, type IcyMetadata, type PlayFormat } from "./models";

const debug = makeDebug("RadioPlayerStore");

const KEEP_METADATA_ENTRIES_NUM = 5;

export enum RadioPlayerStatus {
  Stopped = "Stopped",
  Playing = "Playing",
}

export type RadioPlayerState =
  | {
      status: RadioPlayerStatus.Stopped;
    }
  | {
      status: RadioPlayerStatus.Playing;
      channel: Channel;
      format: PlayFormat;
      objectURL: string;
    };

export interface IcyMetadataEntry {
  pts: number;
  metadata: IcyMetadata;
}

export class RadioPlayerStore {
  private readonly htmlPlayerElement: HTMLAudioElement;

  public state: RadioPlayerState = { status: RadioPlayerStatus.Stopped };
  private setState = (state: RadioPlayerState) => {
    this.state = state;
  };

  public bufferingStatus: null | "buffering" | "playing" = null;
  private setBufferingStatus = (status: "buffering" | "playing") => {
    this.bufferingStatus = status;
  };

  public bufferedTime = 0;
  private setBufferedTime = (bufferedTime: number) => {
    this.bufferedTime = bufferedTime;
  };

  public currentTime = 0;
  private setCurrentTime = (currentTime: number) => {
    this.currentTime = currentTime;
  };

  public get playingChannelId(): null | number {
    if (this.state.status === RadioPlayerStatus.Playing) {
      return this.state.channel.sid;
    }

    return null;
  }

  public get playingChannel(): Channel | null {
    if (this.state.status === RadioPlayerStatus.Playing) {
      return this.state.channel;
    }

    return null;
  }

  public get isPlaying(): boolean {
    return this.state.status === RadioPlayerStatus.Playing;
  }

  public get isBuffering(): boolean {
    return this.bufferingStatus === "buffering";
  }

  public get trackTitle(): null | string {
    for (const entry of this.metadataEntries) {
      if (this.currentTime >= entry.pts) {
        return entry.metadata.stream_title;
      }
    }

    return null;
  }

  public metadataEntries: IcyMetadataEntry[] = [];
  private pushMetadata = (metadata: IcyMetadata | null) => {
    if (metadata === null) {
      this.metadataEntries = [];
    } else {
      const pts = this.metadataEntries.length > 0 ? this.bufferedTime : 0;

      this.metadataEntries.unshift({ pts, metadata });
      this.metadataEntries.splice(KEEP_METADATA_ENTRIES_NUM);
    }
  };

  public constructor() {
    makeObservable<
      RadioPlayerStore,
      "setState" | "setBufferingStatus" | "setBufferedTime" | "setCurrentTime" | "pushMetadata"
    >(this, {
      state: observable.ref,
      setState: action,
      bufferingStatus: observable,
      setBufferingStatus: action,
      bufferedTime: observable,
      setBufferedTime: action,
      currentTime: observable,
      setCurrentTime: action,
      metadataEntries: observable,
      pushMetadata: action,
      playingChannelId: computed,
      playingChannel: computed,
      isPlaying: computed,
      isBuffering: computed,
      trackTitle: computed,
      play: action,
      stop: action,
    });

    const audio = document.createElement("audio");

    audio.controls = false;
    audio.autoplay = false;
    audio.onwaiting = () => this.setBufferingStatus("buffering");
    audio.onplaying = () => this.setBufferingStatus("playing");
    audio.ontimeupdate = () => {
      this.setCurrentTime(audio.currentTime);
    };
    audio.onprogress = () => {
      if (audio.buffered.length > 0) {
        this.setBufferedTime(audio.buffered.end(audio.buffered.length - 1));
      }
    };
    audio.onended = () => {
      if (
        this.state.status === RadioPlayerStatus.Playing &&
        this.state.objectURL === this.htmlPlayerElement.src
      ) {
        debug("Playback unexpectedly ended: restarting");

        this.play(this.state.channel, this.state.format);
      }
    };

    this.htmlPlayerElement = audio;
  }

  public play(channel: Channel, format: PlayFormat) {
    const src = `/flow?s=${channel.sid}&f=${format}`;

    const mediaSource = this.makeMediaSource(src);
    const objectURL = URL.createObjectURL(mediaSource);

    if (this.state.status === RadioPlayerStatus.Playing) {
      URL.revokeObjectURL(this.state.objectURL);
    }

    this.setState({
      status: RadioPlayerStatus.Playing,
      channel,
      format,
      objectURL,
    });

    playAudio(this.htmlPlayerElement, objectURL);
  }

  public stop() {
    if (this.state.status === RadioPlayerStatus.Playing) {
      URL.revokeObjectURL(this.state.objectURL);
    }

    this.setState({
      status: RadioPlayerStatus.Stopped,
    });

    stopAudio(this.htmlPlayerElement);

    this.pushMetadata(null);
    this.setCurrentTime(0);
    this.setBufferedTime(0);
  }

  private makeMediaSource(url: string): MediaSource {
    const localDebug = debug.extend("MediaSource");
    const mediaSource = new MediaSource();
    const abortController = new AbortController();

    mediaSource.addEventListener("sourceclose", () => {
      abortController.abort();
    });

    mediaSource.addEventListener("sourceopen", async () => {
      const [mediaStream, metadataStream, contentType] = await makeIcyDemuxedStream(
        url,
        abortController.signal,
      );
      const sourceBuffer = mediaSource.addSourceBuffer(contentType);

      const metadataLoop = async (signal: AbortSignal) => {
        localDebug("Starting metadata loop");
        try {
          for await (const rawMetadata of streamAsyncIterator(metadataStream, signal)) {
            localDebug("Received metadata: %s", rawMetadata);
            this.pushMetadata(decodeIcyMetadata(rawMetadata));
          }
          localDebug("Cleanup metadata");
          this.pushMetadata(null);
        } finally {
          localDebug("End of metadata loop: closing stream");
          await metadataStream.cancel();
        }
      };

      const mediaLoop = async (signal: AbortSignal) => {
        localDebug("Starting media loop");
        try {
          for await (const bytes of streamAsyncIterator(mediaStream, signal)) {
            if (mediaSource.readyState !== "open") {
              localDebug("MediaSource closed: exiting");
              return;
            }

            await appendBufferAsync(sourceBuffer, bytes);
          }

          if (mediaSource.readyState !== "open") {
            localDebug("MediaSource closed: exiting");
            return;
          }

          localDebug("Media stream completed: ending MediaSource");

          await appendBufferAsync(sourceBuffer, new Uint8Array());

          mediaSource.endOfStream();
        } finally {
          localDebug("End of media loop: closing stream");
          await mediaStream.cancel();
        }
      };

      const metadataLoopPromise = metadataLoop(abortController.signal);
      const mediaLoopPromise = mediaLoop(abortController.signal);

      try {
        localDebug("Starting MediaSource loops");
        await Promise.race([metadataLoopPromise, mediaLoopPromise]);
      } finally {
        localDebug("Some or all of MediaSource loops was interrupted");
        abortController.abort();
        await Promise.all([metadataLoopPromise, mediaLoopPromise]);
      }
    });

    return mediaSource;
  }
}

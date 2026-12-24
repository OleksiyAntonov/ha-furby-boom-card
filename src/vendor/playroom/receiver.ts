import { SAMPLE_RATE } from "./frequencies";
import { GOERTZEL_PROCESSOR_NAME, goertzelProcessorSource } from "./goertzel-processor";
import { combinePacketValues, parsePacket } from "./packet";

export interface ReceivedCommand {
  command: number;
  at: number;
}

export interface SymbolMsg {
  symbol: string | null;
  magnitude: number;
}

/** Window for pairing a high half-packet with the following low half. */
export const PAIRING_WINDOW_MS = 2000;

/** Ignores room echo and output/input latency for this long after our own playback ends. */
export const UNMUTE_GRACE_MS = 150;

/**
 * Best-effort live decoder for Furby's acoustic responses. This is the
 * inverse of the TX path: it classifies incoming audio into the 5 ComAir
 * tones via a Goertzel filter (see goertzel-processor.ts), collapses
 * repeated frames, looks for the same X-interleaved 12-digit pattern the
 * transmitter produces, and runs it through the same checksum table.
 *
 * NOTE: this hasn't been validated against a physical Furby (no hardware
 * available while building this) - treat it as experimental. Mic AGC/noise
 * suppression and ultrasonic roll-off vary a lot across devices/browsers,
 * so detection quality will vary.
 */
export class ComAirReceiver {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private node: AudioWorkletNode | null = null;
  private collapsed: string[] = [];
  private lastSymbol: string | null = null;
  private lastHigh: { value: number; at: number } | null = null;
  // Incremented by stop(); a start() that is still awaiting the microphone
  // or the worklet module notices it was cancelled and releases everything.
  private generation = 0;

  magnitudeThreshold: number;
  /** While true, heard tones are never fed into decoding - set during our own outgoing playback so we can't mistake speaker bleed-through for a Furby response. */
  private muted = false;
  private ignoreUntil = 0;
  private commandHandlers: ((c: ReceivedCommand) => void)[] = [];

  constructor(magnitudeThreshold = 0.01) {
    this.magnitudeThreshold = magnitudeThreshold;
  }

  onCommand(handler: (c: ReceivedCommand) => void): void {
    this.commandHandlers.push(handler);
  }

  setMuted(muted: boolean): void {
    if (muted === this.muted) return;
    this.muted = muted;
    if (muted) {
      // Drop whatever's mid-frame so our own TX tail can't get stitched onto real signal once unmuted.
      this.collapsed = [];
      this.lastSymbol = null;
      this.lastHigh = null;
    } else {
      this.ignoreUntil = Date.now() + UNMUTE_GRACE_MS;
    }
  }

  async start(): Promise<void> {
    if (typeof navigator.mediaDevices?.getUserMedia !== "function") {
      throw new DOMException("This browser has no microphone API", "NotSupportedError");
    }
    const generation = ++this.generation;
    const cancelled = () => {
      if (generation === this.generation) return;
      throw new DOMException("Listening was stopped", "AbortError");
    };

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1,
      },
    });
    if (generation !== this.generation) {
      stream.getTracks().forEach((t) => { t.stop(); });
      cancelled();
    }
    this.stream = stream;

    try {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      try {
        this.ctx = new Ctor({ sampleRate: SAMPLE_RATE });
      } catch {
        this.ctx = new Ctor();
      }
      const ctx = this.ctx;
      // A context created after the permission prompt is outside the user's tap, so
      // iOS may start it suspended and the worklet would never receive audio.
      if (ctx.state !== "running") void ctx.resume().catch(() => undefined);

      if (!(ctx.audioWorklet as AudioWorklet | undefined)) {
        throw new DOMException("This browser has no AudioWorklet support", "NotSupportedError");
      }
      const url = URL.createObjectURL(new Blob([goertzelProcessorSource], { type: "text/javascript" }));
      try {
        await ctx.audioWorklet.addModule(url);
      } finally {
        URL.revokeObjectURL(url);
      }
      cancelled();

      this.source = ctx.createMediaStreamSource(stream);
      this.node = new AudioWorkletNode(ctx, GOERTZEL_PROCESSOR_NAME);
      this.node.port.onmessage = (event: MessageEvent<SymbolMsg>) => {
        this.handleSymbol(event.data);
      };
      this.source.connect(this.node);
    } catch (err) {
      if (generation === this.generation) this.stop();
      throw err;
    }
  }

  stop(): void {
    this.generation++;
    this.node?.port.close();
    this.node?.disconnect();
    this.node = null;
    // Disconnecting the source node explicitly (rather than relying on it
    // being torn down implicitly by stopping tracks/closing the context)
    // matters on iOS Safari, where a MediaStreamAudioSourceNode left attached
    // to the graph can keep the OS recording indicator on even after its
    // tracks are stopped.
    this.source?.disconnect();
    this.source = null;
    this.stream?.getTracks().forEach((t) => { t.stop(); });
    this.stream = null;
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    this.collapsed = [];
    this.lastSymbol = null;
    this.lastHigh = null;
  }

  handleSymbol(msg: SymbolMsg): void {
    if (this.muted || Date.now() < this.ignoreUntil) return;

    const symbol = msg.magnitude >= this.magnitudeThreshold ? msg.symbol : null;
    if (symbol === this.lastSymbol) return;
    this.lastSymbol = symbol;
    if (symbol === null) return;

    this.collapsed.push(symbol);
    if (this.collapsed.length > 64) this.collapsed = this.collapsed.slice(-64);

    this.tryDecode();
  }

  /** Looks for an X-digit-X-digit-...-X run (13 X's around 12 digits) anywhere in the buffer. */
  private tryDecode(): void {
    const buf = this.collapsed;
    for (let start = 0; start < buf.length; start++) {
      if (buf[start] !== "X") continue;

      const digits: string[] = [];
      let i = start + 1;
      while (i + 1 < buf.length && buf[i] !== "X" && buf[i + 1] === "X") {
        digits.push(buf[i] as string);
        i += 2;
        if (digits.length === 12) break;
      }

      if (digits.length === 12) {
        const value = parsePacket(digits.join(""));
        if (value >= 0) {
          this.collapsed = buf.slice(i);
          this.emitPacket(value);
          return;
        }
      }
    }
  }

  private emitPacket(value: number): void {
    const at = Date.now();
    if (value < 32) {
      this.lastHigh = { value, at };
      return;
    }

    if (this.lastHigh && at - this.lastHigh.at < PAIRING_WINDOW_MS) {
      const command = combinePacketValues(this.lastHigh.value, value);
      this.commandHandlers.forEach((h) => { h({ command, at }); });
    }
    // A low half closes the pairing attempt whether or not it matched.
    this.lastHigh = null;
  }
}

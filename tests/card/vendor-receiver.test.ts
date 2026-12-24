// SPDX-FileCopyrightText: 2026 Oleksiy Antonov
// SPDX-License-Identifier: MIT
// Behavioural checks for the vendored Furby's Playroom receiver (FR-CARD-009, CON-CARD-002):
// decoding, pairing, muting and the guarantee that the microphone is released on every path.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GOERTZEL_PROCESSOR_NAME, goertzelProcessorSource } from "../../src/vendor/playroom/goertzel-processor";
import { makePacket } from "../../src/vendor/playroom/packet";
import { ComAirReceiver, PAIRING_WINDOW_MS, type SymbolMsg, UNMUTE_GRACE_MS } from "../../src/vendor/playroom/receiver";
import { synthesizeCommand } from "../../src/vendor/playroom/synth";

const loud = (symbol: string | null): SymbolMsg => ({ symbol, magnitude: 1 });

function feed(receiver: ComAirReceiver, digits: string): void {
  for (const digit of digits) {
    receiver.handleSymbol(loud("X"));
    receiver.handleSymbol(loud(digit));
  }
  receiver.handleSymbol(loud("X"));
  receiver.handleSymbol({ symbol: null, magnitude: 0 });
}

function heard(receiver: ComAirReceiver): number[] {
  const commands: number[] = [];
  receiver.onCommand(({ command }) => commands.push(command));
  return commands;
}

describe("ComAirReceiver decoding", () => {
  it("pairs a high and a low packet into one command", () => {
    const receiver = new ComAirReceiver();
    const commands = heard(receiver);
    const [high, low] = makePacket(905);
    feed(receiver, high);
    expect(commands).toEqual([]);
    feed(receiver, low);
    expect(commands).toEqual([905]);
    feed(receiver, low);
    expect(commands).toEqual([905]);
  });

  it("ignores quiet, repeated, muted, echoed and corrupt symbols", () => {
    vi.useFakeTimers();
    const receiver = new ComAirReceiver(0.5);
    const commands = heard(receiver);
    const [high, low] = makePacket(900);
    // A half heard before our own transmission never pairs with an answer after it.
    feed(receiver, high);
    receiver.setMuted(true);
    feed(receiver, high);
    feed(receiver, low);
    receiver.setMuted(false);
    feed(receiver, high);
    vi.advanceTimersByTime(UNMUTE_GRACE_MS);
    feed(receiver, low);
    expect(commands).toEqual([]);
    receiver.handleSymbol({ symbol: "1", magnitude: 0.1 });
    for (const digit of high) {
      receiver.handleSymbol(loud("X"));
      receiver.handleSymbol(loud("X"));
      receiver.handleSymbol(loud(digit));
    }
    receiver.handleSymbol(loud("X"));
    feed(receiver, `${low.slice(0, 11)}${low[11] === "0" ? "1" : "0"}`);
    expect(commands).toEqual([]);
    feed(receiver, high);
    feed(receiver, low);
    expect(commands).toEqual([900]);
    for (let i = 0; i < 80; i++) receiver.handleSymbol(loud(i % 2 ? "X" : "1"));
    expect(commands).toEqual([900]);
    vi.useRealTimers();
  });

  it("drops a high packet older than the pairing window", () => {
    vi.useFakeTimers();
    const receiver = new ComAirReceiver();
    const commands = heard(receiver);
    const [high, low] = makePacket(911);
    feed(receiver, high);
    vi.advanceTimersByTime(PAIRING_WINDOW_MS);
    feed(receiver, low);
    expect(commands).toEqual([]);
    vi.useRealTimers();
  });

  it("decodes a synthesized Furby answer through the embedded Goertzel processor", () => {
    let Processor: (new () => { port: { postMessage(msg: SymbolMsg): void }; process(inputs: Float32Array[][]): boolean }) | undefined;
    const scope = {
      sampleRate: 44100,
      AudioWorkletProcessor: class { port = { postMessage: (msg: SymbolMsg) => { receiver.handleSymbol(msg); } }; },
      registerProcessor: (name: string, ctor: typeof Processor) => {
        expect(name).toBe(GOERTZEL_PROCESSOR_NAME);
        Processor = ctor;
      },
    };
    const receiver = new ComAirReceiver();
    const commands = heard(receiver);
    // Evaluates the vendored worklet source the way audioWorklet.addModule would.
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const load = new Function("sampleRate", "AudioWorkletProcessor", "registerProcessor", goertzelProcessorSource) as (
      rate: number, base: typeof scope.AudioWorkletProcessor, register: typeof scope.registerProcessor,
    ) => void;
    load(
      scope.sampleRate, scope.AudioWorkletProcessor, scope.registerProcessor,
    );
    if (!Processor) throw new Error("processor not registered");
    const processor = new Processor();
    expect(processor.process([])).toBe(true);
    const samples = synthesizeCommand(905);
    for (let i = 0; i < samples.length; i += 128) processor.process([[samples.subarray(i, i + 128)]]);
    expect(commands).toEqual([905]);
  });
});

class Track {
  stopped = false;
  stop() {
    this.stopped = true;
  }
}

class Context {
  static instances: Context[] = [];
  static rejectRate = false;
  static noWorklet = false;
  static failModule = false;
  static moduleGate: Promise<void> = Promise.resolve();
  static initialState = "running";
  state = Context.initialState;
  resume = vi.fn(() => Promise.reject(new Error("resume failed")));
  closed = false;
  modules: string[] = [];
  audioWorklet: { addModule(url: string): Promise<void> } | undefined;
  source = { connect: vi.fn(), disconnect: vi.fn() };
  constructor(options?: { sampleRate: number }) {
    if (options && Context.rejectRate) throw new Error("sampleRate unsupported");
    Context.instances.push(this);
    this.audioWorklet = Context.noWorklet ? undefined : {
      addModule: async (url: string) => {
        this.modules.push(url);
        await Context.moduleGate;
        if (Context.failModule) throw new Error("module failed");
      },
    };
  }
  createMediaStreamSource() {
    return this.source;
  }
  close() {
    this.closed = true;
    return Promise.reject(new Error("already closed"));
  }
}

class Node {
  static instances: Node[] = [];
  port = { onmessage: null as null | ((event: { data: SymbolMsg }) => void), close: vi.fn() };
  disconnect = vi.fn();
  constructor(readonly context: Context, readonly name: string) {
    Node.instances.push(this);
  }
}

describe("ComAirReceiver microphone lifecycle", () => {
  let tracks: Track[];
  let getUserMedia: ReturnType<typeof vi.fn<() => Promise<{ getTracks(): Track[] }>>>;
  let revoke: ReturnType<typeof vi.fn<(url: string) => void>>;

  beforeEach(() => {
    tracks = [];
    getUserMedia = vi.fn<() => Promise<{ getTracks(): Track[] }>>(() => {
      const track = new Track();
      tracks.push(track);
      return Promise.resolve({ getTracks: () => [track] });
    });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
    Object.assign(window, { AudioContext: Context, AudioWorkletNode: Node });
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:goertzel");
    revoke = vi.fn<(url: string) => void>();
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(revoke);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Context.instances = [];
    Context.rejectRate = Context.noWorklet = Context.failModule = false;
    Context.moduleGate = Promise.resolve();
    Context.initialState = "running";
    Node.instances = [];
    Reflect.deleteProperty(navigator, "mediaDevices");
    Reflect.deleteProperty(window, "AudioContext");
    Reflect.deleteProperty(window, "webkitAudioContext");
    Reflect.deleteProperty(window, "AudioWorkletNode");
  });

  it("opens an unprocessed mono microphone, loads the worklet from a Blob and releases everything", async () => {
    const receiver = new ComAirReceiver();
    const commands = heard(receiver);
    await receiver.start();
    expect(getUserMedia).toHaveBeenCalledWith({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 },
    });
    const context = Context.instances[0];
    const node = Node.instances[0];
    expect(context.modules).toEqual(["blob:goertzel"]);
    expect(revoke.mock.calls).toEqual([["blob:goertzel"]]);
    expect(node.name).toBe(GOERTZEL_PROCESSOR_NAME);
    expect(context.source.connect.mock.calls).toEqual([[node]]);
    const [high, low] = makePacket(907);
    for (const digits of [high, low]) {
      for (const digit of digits) {
        node.port.onmessage?.({ data: loud("X") });
        node.port.onmessage?.({ data: loud(digit) });
      }
      node.port.onmessage?.({ data: loud("X") });
      node.port.onmessage?.({ data: loud(null) });
    }
    expect(commands).toEqual([907]);
    receiver.stop();
    expect(node.port.close.mock.calls).toHaveLength(1);
    expect(node.disconnect.mock.calls).toHaveLength(1);
    expect(context.source.disconnect.mock.calls).toHaveLength(1);
    expect(context.closed).toBe(true);
    expect(tracks.every((track) => track.stopped)).toBe(true);
    receiver.stop();
  });

  it("resumes a context that iOS created suspended after the permission prompt", async () => {
    const receiver = new ComAirReceiver();
    await receiver.start();
    expect(Context.instances[0]?.resume).not.toHaveBeenCalled();
    receiver.stop();
    Context.initialState = "suspended";
    await receiver.start();
    expect(Context.instances[1]?.resume).toHaveBeenCalledTimes(1);
    receiver.stop();
  });

  it("falls back to webkitAudioContext and the default sample rate", async () => {
    Reflect.deleteProperty(window, "AudioContext");
    Object.assign(window, { webkitAudioContext: Context });
    Context.rejectRate = true;
    const receiver = new ComAirReceiver();
    await receiver.start();
    expect(Context.instances).toHaveLength(1);
    receiver.stop();
  });

  it("reports missing browser support as NotSupportedError and releases the microphone", async () => {
    Reflect.deleteProperty(navigator, "mediaDevices");
    await expect(new ComAirReceiver().start()).rejects.toMatchObject({ name: "NotSupportedError" });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
    Context.noWorklet = true;
    await expect(new ComAirReceiver().start()).rejects.toMatchObject({ name: "NotSupportedError" });
    expect(tracks[0]?.stopped).toBe(true);
    Context.noWorklet = false;
    Context.failModule = true;
    await expect(new ComAirReceiver().start()).rejects.toThrow("module failed");
    expect(tracks[1]?.stopped).toBe(true);
    expect(revoke.mock.calls).toHaveLength(1);
  });

  it("aborts a start that is stopped while waiting for permission or the worklet", async () => {
    let grant: (() => void) | undefined;
    getUserMedia.mockImplementationOnce(() => new Promise<{ getTracks(): Track[] }>((resolve) => {
      grant = () => {
        const track = new Track();
        tracks.push(track);
        resolve({ getTracks: () => [track] });
      };
    }));
    const receiver = new ComAirReceiver();
    const waiting = receiver.start();
    receiver.stop();
    grant?.();
    await expect(waiting).rejects.toMatchObject({ name: "AbortError" });
    expect(tracks[0]?.stopped).toBe(true);
    expect(Context.instances).toHaveLength(0);

    let load: (() => void) | undefined;
    Context.moduleGate = new Promise((resolve) => { load = resolve; });
    const loading = receiver.start();
    await vi.waitFor(() => { expect(Context.instances).toHaveLength(1); });
    receiver.stop();
    load?.();
    await expect(loading).rejects.toMatchObject({ name: "AbortError" });
    expect(tracks[1]?.stopped).toBe(true);
    expect(Node.instances).toHaveLength(0);
  });
});

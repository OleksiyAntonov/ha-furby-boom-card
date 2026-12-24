// SPDX-FileCopyrightText: 2026 Oleksiy Antonov
// SPDX-License-Identifier: MIT
// Behavioural checks for the pinned Furby's Playroom engine shipped in the bundle
// (CON-CARD-001, FR-CARD-002).
import { afterEach, describe, expect, it, vi } from "vitest";
import { baseFreq } from "../../src/vendor/playroom/frequencies";
import { combinePacketValues, makePacket, parsePacket } from "../../src/vendor/playroom/packet";
import { ComAirPlayer, PLAYBACK_TIMEOUT_MS, RESUME_TIMEOUT_MS } from "../../src/vendor/playroom/player";

describe("ComAir packets", () => {
  it("round-trips every command through both packets", () => {
    for (let command = 0; command <= 1023; command++) {
      const [high, low] = makePacket(command);
      expect(combinePacketValues(parsePacket(high), parsePacket(low))).toBe(command);
    }
  });

  it("rejects out-of-range commands and corrupt packets", () => {
    for (const command of [-1, 1024, 1.5]) expect(() => makePacket(command)).toThrow(RangeError);
    const [high] = makePacket(350);
    expect(parsePacket("12")).toBe(-1);
    expect(parsePacket(`0${high.slice(1)}`)).toBe(-1);
    expect(parsePacket(`${high.slice(0, 4)}${high[4] === "0" ? "1" : "0"}${high.slice(5)}`)).toBe(-1);
  });

  it("rejects unknown symbols", () => {
    expect(baseFreq("X")).toBe(17500);
    expect(() => baseFreq("9")).toThrow(/Unknown ComAir symbol/);
  });
});

class Context {
  static instances: Context[] = [];
  state = "running";
  destination = {};
  resume = vi.fn(() => Promise.resolve());
  close = vi.fn(() => Promise.resolve());
  source = { buffer: null as unknown, onended: null as null | (() => void), connect: vi.fn(), start: vi.fn(), stop: vi.fn(), disconnect: vi.fn() };
  constructor(options?: { sampleRate: number }) {
    if (options && Context.rejectRate) throw new Error("sampleRate unsupported");
    Context.instances.push(this);
  }
  static rejectRate = false;
  createBuffer() {
    return { copyToChannel: vi.fn() };
  }
  createBufferSource() {
    return this.source;
  }
}

describe("ComAirPlayer", () => {
  afterEach(() => {
    vi.useRealTimers();
    Context.instances = [];
    Context.rejectRate = false;
    Reflect.deleteProperty(window, "AudioContext");
    Reflect.deleteProperty(window, "webkitAudioContext");
  });

  it("falls back to webkitAudioContext without a sample rate and reports playback", async () => {
    Object.assign(window, { AudioContext: undefined, webkitAudioContext: Context });
    Context.rejectRate = true;
    const player = new ComAirPlayer();
    const playing = vi.fn();
    player.onPlaybackChange(playing);
    const sent = player.send(350);
    await vi.waitFor(() => { expect(Context.instances[0]?.source.start).toHaveBeenCalled(); });
    Context.instances[0]?.source.onended?.();
    await sent;
    expect(playing.mock.calls).toEqual([[true], [false]]);
    expect(Context.instances[0]?.source.disconnect).toHaveBeenCalled();
  });

  it("resumes an interrupted iOS context before playing", async () => {
    Object.assign(window, { AudioContext: Context });
    const player = new ComAirPlayer();
    player.unlock();
    const [context] = Context.instances as [Context];
    context.state = "interrupted";
    const sent = player.send(350);
    await vi.waitFor(() => { expect(context.source.start).toHaveBeenCalled(); });
    expect(context.resume).toHaveBeenCalledTimes(1);
    context.source.onended?.();
    await sent;
  });

  it("drops a wedged context after resume or playback timeouts", async () => {
    vi.useFakeTimers();
    Object.assign(window, { AudioContext: Context });
    const player = new ComAirPlayer();
    player.unlock();
    const [context] = Context.instances as [Context];
    context.state = "suspended";
    context.resume.mockReturnValue(new Promise(() => undefined));
    const resume = expect(player.send(350)).rejects.toThrow(/resume in time/);
    await vi.advanceTimersByTimeAsync(RESUME_TIMEOUT_MS);
    await resume;
    expect(context.close).toHaveBeenCalled();

    const playback = expect(player.send(350)).rejects.toThrow(/stuck/);
    await vi.advanceTimersByTimeAsync(PLAYBACK_TIMEOUT_MS);
    await playback;
    expect(Context.instances).toHaveLength(2);
    expect(Context.instances[1]?.source.stop).toHaveBeenCalled();
    expect(Context.instances[1]?.source.disconnect).toHaveBeenCalled();
  });
});

// SPDX-FileCopyrightText: 2026 Oleksiy Antonov
// SPDX-License-Identifier: MIT
// Verifies FR-CARD-001..005, NFR-CARD-002 and CON-CARD-002 with a mocked hass object.
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

interface FakeSource {
  buffer: unknown;
  onended: (() => void) | null;
  connect: () => void;
  start: () => void;
}

const audio = {
  contexts: 0,
  started: 0,
  unlocked: false,
  fail: false,
  failResume: false,
  source: null as FakeSource | null,
};

class FakeAudioContext {
  state = "suspended";
  destination = {};
  constructor() {
    audio.contexts++;
  }
  resume(): Promise<void> {
    audio.unlocked = true;
    if (audio.failResume) return Promise.reject(new Error("Audio blocked"));
    this.state = "running";
    return Promise.resolve();
  }
  close(): Promise<void> {
    return Promise.resolve();
  }
  createBuffer(channels: number, length: number, rate: number) {
    expect(channels).toBe(1);
    expect(rate).toBe(44100);
    return {
      copyToChannel(samples: Float32Array) {
        expect(samples).toHaveLength(length);
        expect(samples.some((sample) => sample !== 0)).toBe(true);
      },
    };
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null,
      onended: null,
      connect: () => undefined,
      start: () => {
        if (audio.fail) throw new Error("No speaker");
        audio.started++;
      },
    };
    audio.source = source;
    return source;
  }
}

type Card = HTMLElement & {
  setConfig(config: unknown): void;
  hass: { language?: string; locale?: { language?: string } };
  getCardSize(): number;
};
type CardClass = CustomElementConstructor & { getStubConfig(): unknown };
type HaWindow = Window & { customCards?: { type: string }[] };

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function mount(): Card {
  const card = document.createElement("furby-boom-card") as Card;
  document.body.append(card);
  return card;
}

function parts(card: Card) {
  const root = card.shadowRoot;
  if (!root) throw new Error("missing shadow root");
  return {
    heading: root.querySelector("h2"),
    hint: root.querySelector(".hint"),
    status: root.querySelector('[role="status"]'),
    buttons: [...root.querySelectorAll("button")],
  };
}

beforeAll(async () => {
  Object.assign(window, { AudioContext: FakeAudioContext });
  await import("../../src/furby-boom-card");
  vi.resetModules();
  await import("../../src/furby-boom-card");
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("furby-boom-card", () => {
  it("registers the element and picker entry once", () => {
    const cards = (window as HaWindow).customCards ?? [];
    expect(cards.filter(({ type }) => type === "furby-boom-card")).toHaveLength(1);
    const cardClass = customElements.get("furby-boom-card") as CardClass;
    expect(cardClass.getStubConfig()).toEqual({ title: "Furby Boom" });
    expect(mount().getCardSize()).toBe(5);
  });

  it("validates configuration and toggles fullscreen", () => {
    const card = mount();
    for (const config of [null, [], "card"]) {
      expect(() => { card.setConfig(config); }).toThrow(/configuration object/);
    }
    expect(() => { card.setConfig({ title: "" }); }).toThrow(/non-empty/);
    expect(() => { card.setConfig({ title: 3 }); }).toThrow(/non-empty/);
    expect(() => { card.setConfig({ fullscreen: "yes" }); }).toThrow(/true or false/);
    card.setConfig({});
    expect(parts(card).heading?.textContent).toBe("Furby Boom");
    card.setConfig({ type: "custom:furby-boom-card", title: "Playroom", fullscreen: true, card_mod: {} });
    expect(parts(card).heading?.textContent).toBe("Playroom");
    expect(card.hasAttribute("fullscreen")).toBe(true);
    card.setConfig({ title: "Playroom" });
    expect(card.hasAttribute("fullscreen")).toBe(false);
  });

  it("follows the Home Assistant language", () => {
    const card = mount();
    const { buttons, hint } = parts(card);
    expect(buttons.map((button) => button.textContent)).toEqual(["Feed", "Talk", "Sing", "Laugh", "Burp", "Sleep"]);
    card.hass = { language: "en", locale: { language: "de-DE" } };
    expect(buttons[0]?.textContent).toBe("Füttern");
    expect(hint?.textContent).toMatch(/Wecke Furby/);
    card.hass = { language: "de" };
    expect(buttons[5]?.textContent).toBe("Schlafen");
    card.hass = {};
    expect(buttons[0]?.textContent).toBe("Feed");
  });

  it("plays one real ComAir buffer per activation and reports failures", async () => {
    const card = mount();
    card.hass = { language: "de" };
    const { buttons, status } = parts(card);
    expect(audio.contexts).toBe(0);
    buttons[0]?.click();
    expect(audio.unlocked).toBe(true);
    buttons[1]?.click();
    await flush();
    expect(audio.started).toBe(1);
    expect(buttons[0]?.getAttribute("aria-disabled")).toBe("true");
    expect(status?.textContent).toMatch(/wird abgespielt/);
    audio.source?.onended?.();
    await flush();
    expect(buttons[0]?.hasAttribute("aria-disabled")).toBe(false);
    expect(status?.textContent).toMatch(/Achte auf Furbys Reaktion/);

    const diagnostics = vi.spyOn(console, "error").mockImplementation(() => undefined);
    audio.fail = true;
    buttons[1]?.click();
    await flush();
    expect(diagnostics).toHaveBeenCalledTimes(1);
    expect(status?.textContent).toMatch(/konnte nicht abgespielt werden/);
    expect(buttons[1]?.hasAttribute("aria-disabled")).toBe(false);

    audio.fail = false;
    audio.failResume = true;
    buttons[1]?.click();
    await flush();
    expect(diagnostics).toHaveBeenCalledTimes(2);
    expect(audio.started).toBe(1);

    audio.failResume = false;
    buttons[1]?.click();
    await flush();
    expect(audio.started).toBe(2);
    audio.source?.onended?.();
    await flush();
  });
});

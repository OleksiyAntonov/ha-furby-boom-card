// SPDX-FileCopyrightText: 2026 Oleksiy Antonov
// SPDX-License-Identifier: MIT
// Verifies FR-CARD-001..009, NFR-CARD-002, NFR-CARD-003, NFR-CARD-005 and CON-CARD-002 with a mocked hass object
// and a mocked microphone receiver (the real receiver is covered in vendor-playroom.test.ts).
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

interface FakeSource {
  buffer: unknown;
  onended: (() => void) | null;
  connect: () => void;
  start: () => void;
  stop: () => void;
  disconnect: () => void;
}

const audio = {
  contexts: 0,
  started: 0,
  unlocked: false,
  fail: false,
  failResume: false,
  source: null as FakeSource | null,
};

const mic = vi.hoisted(() => {
  type Handler = (command: { command: number; at: number }) => void;
  class FakeReceiver {
    static instances: FakeReceiver[] = [];
    static startError: Error | undefined;
    handlers: Handler[] = [];
    muted: boolean[] = [];
    stops = 0;
    constructor() {
      FakeReceiver.instances.push(this);
    }
    onCommand(handler: Handler) {
      this.handlers.push(handler);
    }
    setMuted(muted: boolean) {
      this.muted.push(muted);
    }
    start(): Promise<void> {
      return FakeReceiver.startError === undefined ? Promise.resolve() : Promise.reject(FakeReceiver.startError);
    }
    stop() {
      this.stops++;
    }
    hear(command: number) {
      for (const handler of this.handlers) handler({ command, at: 0 });
    }
  }
  return FakeReceiver;
});
vi.mock("../../src/vendor/playroom/receiver", () => ({ ComAirReceiver: mic }));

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
      stop: () => {
        if (audio.fail) throw new DOMException("Not started", "InvalidStateError");
      },
      disconnect: () => undefined,
    };
    audio.source = source;
    return source;
  }
}

type Card = HTMLElement & {
  setConfig(config: unknown): void;
  preview: boolean;
  editMode: boolean;
  hass: { language?: string; locale?: { language?: string } };
  getCardSize(): number;
};
interface ConfigForm {
  schema: { name: string; selector: Record<string, unknown> }[];
  computeLabel(schema: { name: string }): string | undefined;
  computeHelper(schema: { name: string }): string | undefined;
  assertConfig(config: unknown): void;
}
type CardClass = CustomElementConstructor & { getStubConfig(): unknown; getConfigForm(): ConfigForm };
type HaWindow = Window & { customCards?: { type: string; preview?: boolean; documentationURL?: string }[] };

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function mount(): Card {
  const card = document.createElement("furby-boom-card") as Card;
  document.body.append(card);
  return card;
}

function parts(card: Card) {
  const root = card.shadowRoot;
  if (!root) throw new Error("missing shadow root");
  const all = (selector: string): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(selector)];
  const one = (selector: string): HTMLElement => {
    const node = root.querySelector<HTMLElement>(selector);
    if (!node) throw new Error(`missing ${selector}`);
    return node;
  };
  return {
    heading: one("h2"),
    status: one('[role="status"]'),
    tablist: one('[role="tablist"]'),
    tabs: all('[role="tab"]'),
    panels: all('[role="tabpanel"]'),
    commands: all(".command"),
    surprise: one(".surprise"),
    ask: one(".ask"),
    result: one(".result"),
    note: one(".note"),
    css: one("style").textContent,
  };
}

const ids = (panel: Element | undefined) =>
  [...(panel?.querySelectorAll<HTMLButtonElement>(".command") ?? [])].map((button) => Number(button.dataset.command));

async function finishPlayback(): Promise<void> {
  await vi.waitFor(() => { expect(audio.source).not.toBeNull(); });
  audio.source?.onended?.();
  audio.source = null;
  await flush();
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
  vi.useRealTimers();
  mic.instances = [];
  mic.startError = undefined;
  audio.source = null;
});

describe("furby-boom-card", () => {
  it("registers the element and picker entry once", () => {
    const cards = (window as HaWindow).customCards ?? [];
    expect(cards.filter(({ type }) => type === "furby-boom-card")).toHaveLength(1);
    const cardClass = customElements.get("furby-boom-card") as CardClass;
    expect(cardClass.getStubConfig()).toEqual({ title: "Furby Boom" });
    expect(mount().getCardSize()).toBe(8);
  });

  it("offers a localized visual editor form", () => {
    const entry = (window as HaWindow).customCards?.find(({ type }) => type === "furby-boom-card");
    expect(entry?.preview).toBe(true);
    expect(entry?.documentationURL).toContain("/ha-furby-boom-card/usage.html");
    const form = (customElements.get("furby-boom-card") as CardClass).getConfigForm();
    expect(form.schema).toEqual([
      { name: "title", selector: { text: {} } },
      { name: "fullscreen", selector: { boolean: {} } },
    ]);
    document.documentElement.lang = "de-DE";
    expect(form.computeLabel({ name: "fullscreen" })).toBe("Vollbild");
    expect(form.computeHelper({ name: "title" })).toMatch(/Leer lassen/);
    document.documentElement.lang = "en";
    expect(form.computeLabel({ name: "title" })).toBe("Title");
    expect(form.computeLabel({ name: "type" })).toBeUndefined();
    expect(() => { form.assertConfig({ type: "custom:furby-boom-card", title: "Playroom", card_mod: {} }); }).not.toThrow();
    expect(() => { form.assertConfig({ fullscreen: "yes" }); }).toThrow(/true or false/);
  });

  it("keeps a fullscreen card framed while Home Assistant previews it", () => {
    const card = mount();
    card.setConfig({ fullscreen: true });
    card.preview = true;
    expect(card.hasAttribute("fullscreen")).toBe(false);
    card.setConfig({ title: "Playroom", fullscreen: true });
    expect(card.hasAttribute("fullscreen")).toBe(false);
    card.preview = false;
    expect(card.hasAttribute("fullscreen")).toBe(true);
    card.editMode = true;
    expect(card.hasAttribute("fullscreen")).toBe(false);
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
    expect(parts(card).heading.textContent).toBe("Furby Boom");
    card.setConfig({ title: "Playroom", fullscreen: true });
    card.setConfig({ title: undefined, fullscreen: undefined });
    expect(parts(card).heading.textContent).toBe("Furby Boom");
    expect(card.hasAttribute("fullscreen")).toBe(false);
    card.setConfig({ type: "custom:furby-boom-card", title: "Playroom", fullscreen: true, card_mod: {} });
    expect(parts(card).heading.textContent).toBe("Playroom");
    expect(card.hasAttribute("fullscreen")).toBe(true);
    card.setConfig({ title: "Playroom" });
    expect(card.hasAttribute("fullscreen")).toBe(false);
  });

  it("offers every Playroom Kids command in its category tab", () => {
    const { tabs, panels, commands } = parts(mount());
    expect(tabs.map((tab) => tab.id)).toEqual(["tab-tricks", "tab-food", "tab-music", "tab-mood"]);
    expect(ids(panels[0])).toEqual([865, 864, 863, 866, 867, 868, 869, 862]);
    expect(ids(panels[1])).toEqual([350, 352, 353, 354, 355, 356, 358, 359, 372, 417]);
    expect(ids(panels[2])).toEqual([721, 722, 723, 724, 889, 718]);
    expect(ids(panels[3])).toEqual([]);
    expect(commands).toHaveLength(24);
    expect(new Set(commands.map((button) => button.dataset.command)).size).toBe(24);
  });

  it("selects a category with the top row, by tap or arrow keys", () => {
    const { tabs, panels, tablist } = parts(mount());
    const selected = () => tabs.map((tab) => tab.getAttribute("aria-selected"));
    expect(selected()).toEqual(["true", "false", "false", "false"]);
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(panels.map((panel) => panel.hidden)).toEqual([false, true, true, true]);
    tabs.forEach((tab, index) => {
      expect(tab.getAttribute("aria-controls")).toBe(panels[index]?.id);
      expect(panels[index]?.getAttribute("aria-labelledby")).toBe(tab.id);
    });
    expect(tablist.getAttribute("aria-label")).toBe("Furby commands");

    tabs[2]?.click();
    expect(selected()).toEqual(["false", "false", "true", "false"]);
    expect(panels.map((panel) => panel.hidden)).toEqual([true, true, false, true]);
    const press = (index: number, key: string) => {
      const event = new KeyboardEvent("keydown", { key, cancelable: true });
      tabs[index]?.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(press(2, "ArrowRight")).toBe(true);
    expect(selected()[3]).toBe("true");
    expect((tabs[3]?.getRootNode() as ShadowRoot).activeElement).toBe(tabs[3]);
    press(3, "ArrowRight");
    expect(selected()[0]).toBe("true");
    press(0, "ArrowLeft");
    expect(selected()[3]).toBe("true");
    press(3, "Home");
    expect(selected()[0]).toBe("true");
    press(0, "End");
    expect(selected()[3]).toBe("true");
    expect(press(3, "Enter")).toBe(false);
    expect(selected()[3]).toBe("true");
  });

  it("follows the Home Assistant language", () => {
    const card = mount();
    const { tabs, commands, surprise, status, ask, tablist } = parts(card);
    const text = (node: Element | undefined) => node?.querySelector(".label")?.textContent;
    expect(tabs.map(text)).toEqual(["Silly Tricks", "Feed Furby", "Dance Party", "Furby Mood"]);
    expect(text(commands[0])).toBe("Furby Fart");
    expect(commands[0]?.querySelector(".sub")?.textContent).toBe("Toot toot!");
    expect(status.textContent).toMatch(/Wake Furby/);
    const panel = card.shadowRoot?.querySelector(".panel");
    expect(panel?.getAttribute("lang")).toBe("en");
    card.hass = { language: "en", locale: { language: "de-DE" } };
    expect(panel?.getAttribute("lang")).toBe("de");
    expect(tabs.map(text)).toEqual(["Quatsch-Tricks", "Furby füttern", "Tanzparty", "Furby-Laune"]);
    expect(text(commands[8])).toBe("Pizza-Party");
    expect(text(surprise)).toBe("Überrasch mich!");
    expect(surprise.parentElement?.tagName).toBe("HEADER");
    expect(text(ask)).toBe("Furbys Laune fragen");
    expect(tablist.getAttribute("aria-label")).toBe("Furby-Befehle");
    expect(status.textContent).toMatch(/Wecke Furby/);
    card.hass = { language: "de" };
    expect(text(commands[23])).toBe("Müdes Gähnen");
    card.hass = {};
    expect(text(commands[0])).toBe("Furby Fart");
  });

  it("shows the Playroom emoji as decorative icons before each label", () => {
    const { tabs, commands, surprise, ask } = parts(mount());
    const icon = (button: Element | undefined) => button?.querySelector(".icon");
    expect(tabs.map((tab) => icon(tab)?.textContent)).toEqual(["🤪", "🍕", "🎶", "🔮"]);
    expect(commands.slice(0, 8).map((button) => icon(button)?.textContent)).toEqual(["💨", "🫧", "😂", "🐱", "🤧", "🎤", "🗣️", "😴"]);
    expect(icon(surprise)?.textContent).toBe("🎲");
    expect(icon(ask)?.textContent).toBe("🔮");
    for (const button of [...tabs, ...commands, surprise, ask]) {
      expect(button.firstElementChild?.className).toBe("icon");
      expect(icon(button)?.getAttribute("aria-hidden")).toBe("true");
    }
  });

  it("keeps the title in the header row and pins fullscreen to the view edges", () => {
    const view = document.createElement("div");
    document.body.append(view);
    vi.spyOn(view, "getBoundingClientRect").mockReturnValue({ left: 256, right: 900, width: 644 } as DOMRect);
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1000);
    const card = document.createElement("furby-boom-card") as Card;
    view.append(card);
    expect(card.shadowRoot?.querySelector("header > h2")).not.toBeNull();
    card.setConfig({});
    expect(card.style.getPropertyValue("--furby-view-left")).toBe("");
    card.setConfig({ fullscreen: true });
    expect(card.style.getPropertyValue("--furby-view-left")).toBe("256px");
    expect(card.style.getPropertyValue("--furby-view-right")).toBe("100px");
    vi.spyOn(view, "getBoundingClientRect").mockReturnValue({ left: 0, right: 0, width: 0 } as DOMRect);
    window.dispatchEvent(new Event("resize"));
    expect(card.style.getPropertyValue("--furby-view-left")).toBe("");
    card.remove();
    view.append(card);
    expect(card.style.getPropertyValue("--furby-view-left")).toBe("");
    card.setConfig({ fullscreen: false });
    view.remove();
  });

  it("precedes every container-relative size with a viewport fallback for iOS 15", () => {
    const { css } = parts(mount());
    const declarations = css.split(/[;{}]/).map((part) => part.trim());
    const relative = declarations.filter((part) => part.includes("cqi"));
    expect(relative.length).toBeGreaterThan(0);
    for (const declaration of relative) {
      const index = declarations.indexOf(declaration);
      expect(declarations[index - 1]).toBe(declaration.replaceAll("cqi", "vw"));
    }
    expect(css).toMatch(/@supports not \(container-type: inline-size\) \{\s*@media \(min-width: 560px\) \{\s*\.grid \{ grid-template-columns: repeat\(4/);
    expect(css).toMatch(/@media \(min-width: 900px\) \{ \.grid \{ grid-template-columns: repeat\(5/);
  });

  it("sizes icons and columns for phones, landscape phones and wall displays", () => {
    const { css } = parts(mount());
    expect(css).toContain("font-size: min(clamp(2.25rem, 12cqi, 5.5rem), 10vh)");
    expect(css).toContain("grid-template-columns: repeat(3, minmax(0, 1fr))");
    expect(css).toContain("@container (min-width: 900px) { .grid { grid-template-columns: repeat(5");
    expect(css).toMatch(/@media \(orientation: landscape\) and \(max-height: 500px\) \{\s*\.bar button \{ flex-direction: row; \}\s*\.grid \{ grid-template-columns: repeat\(5/);
    expect(css).toContain("min-block-size: 64px");
    expect(css).toContain(".surprise { flex: 0 1 auto; flex-direction: row;");
    expect(css).toContain("header { flex: none;");
    expect(css).toContain(".bar { flex: none;");
    expect(css).toContain("hyphens: auto;");
    expect(css).not.toContain("overflow-wrap: anywhere");
    expect(css).toContain(".panels { flex: 1 1 auto; min-block-size: 0; overflow-y: auto;");
  });

  it("uses the shadow host as the view when the card is a shadow-root child", () => {
    const host = document.createElement("div");
    document.body.append(host);
    vi.spyOn(host, "getBoundingClientRect").mockReturnValue({ left: 0, right: 390, width: 390 } as DOMRect);
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(390);
    const card = document.createElement("furby-boom-card") as Card;
    host.attachShadow({ mode: "open" }).append(card);
    card.setConfig({ fullscreen: true });
    expect(card.style.getPropertyValue("--furby-view-left")).toBe("0px");
    expect(card.style.getPropertyValue("--furby-view-right")).toBe("0px");
    const fragment = document.createDocumentFragment();
    fragment.append(card);
    card.setConfig({ fullscreen: true });
    expect(card.style.getPropertyValue("--furby-view-left")).toBe("");
  });

  it("plays one real ComAir buffer per activation and reports failures", async () => {
    const card = mount();
    card.hass = { language: "de" };
    const { commands, surprise, ask, status } = parts(card);
    expect(audio.contexts).toBe(0);
    commands[0]?.click();
    expect(audio.unlocked).toBe(true);
    commands[1]?.click();
    surprise.click();
    ask.click();
    await flush();
    expect(audio.started).toBe(1);
    expect(mic.instances).toHaveLength(0);
    for (const button of [commands[5], surprise, ask]) expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(status.textContent).toBe("„Furby-Pups“ wird abgespielt…");
    await finishPlayback();
    expect(commands[0]?.hasAttribute("aria-disabled")).toBe(false);
    expect(status.textContent).toMatch(/Achte auf Furbys Reaktion/);

    const diagnostics = vi.spyOn(console, "error").mockImplementation(() => undefined);
    audio.fail = true;
    commands[1]?.click();
    await flush();
    expect(diagnostics).toHaveBeenCalledTimes(1);
    expect(status.textContent).toMatch(/konnte nicht abgespielt werden/);
    expect(commands[1]?.hasAttribute("aria-disabled")).toBe(false);

    audio.fail = false;
    audio.failResume = true;
    commands[1]?.click();
    await flush();
    expect(diagnostics).toHaveBeenCalledTimes(2);
    expect(audio.started).toBe(1);

    audio.failResume = false;
    commands[1]?.click();
    await flush();
    expect(audio.started).toBe(2);
    await finishPlayback();
  });

  it("surprises with a random command, opens its tab and highlights it briefly", async () => {
    vi.useFakeTimers();
    const card = mount();
    const { tabs, commands, surprise, status } = parts(card);
    vi.spyOn(Math, "random").mockReturnValue(0.999);
    surprise.click();
    const yawn = commands[23];
    expect(yawn.dataset.command).toBe("718");
    expect(tabs[2]?.getAttribute("aria-selected")).toBe("true");
    expect(yawn.classList.contains("picked")).toBe(true);
    expect(status.textContent).toBe("Playing “Sleepy Yawn”…");
    await vi.advanceTimersByTimeAsync(1);
    audio.source?.onended?.();
    await vi.advanceTimersByTimeAsync(1);
    expect(status.textContent).toMatch(/Tone played/);

    vi.spyOn(Math, "random").mockReturnValue(0);
    surprise.click();
    expect(tabs[0]?.getAttribute("aria-selected")).toBe("true");
    expect(yawn.classList.contains("picked")).toBe(false);
    expect(commands[0]?.classList.contains("picked")).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    audio.source?.onended?.();
    await vi.advanceTimersByTimeAsync(2200);
    expect(commands[0]?.classList.contains("picked")).toBe(false);
  });

  it("explains the mood check before any answer", () => {
    const card = mount();
    const { result, note } = parts(card);
    expect(result.querySelector(".icon")?.textContent).toBe("💭");
    expect(result.querySelector("strong")?.hidden).toBe(true);
    expect(result.querySelector("p")?.textContent).toMatch(/hasn't told us/);
    expect(note.textContent).toMatch(/microphone listens for up to 20 seconds.*Nothing is recorded/);
    card.hass = { language: "de" };
    expect(note.textContent).toMatch(/Nichts wird aufgenommen/);
  });

  it("asks Furby's mood, listens only until the answer and shows the personality", async () => {
    const card = mount();
    card.hass = { language: "de" };
    const { ask, status, result, commands } = parts(card);
    ask.click();
    expect(audio.unlocked).toBe(true);
    expect(status.textContent).toBe("Mikrofon wird gestartet…");
    const receiver = mic.instances[0];
    await flush();
    expect(status.textContent).toBe("„Furby-Laune“ wird abgespielt…");
    expect(receiver.muted).toEqual([true]);
    expect(commands[0]?.getAttribute("aria-disabled")).toBe("true");
    await finishPlayback();
    expect(receiver.muted).toEqual([true, false]);
    expect(status.textContent).toMatch(/Höre zu/);
    receiver.hear(350);
    await flush();
    expect(receiver.stops).toBe(0);
    receiver.hear(905);
    await flush();
    expect(receiver.stops).toBeGreaterThan(0);
    expect(status.textContent).toBe("Furby hat geantwortet: Tratschkönigin!");
    expect(result.querySelector(".icon")?.textContent).toBe("💅");
    expect(result.querySelector("strong")?.textContent).toBe("Tratschkönigin");
    expect(result.querySelector("strong")?.hidden).toBe(false);
    card.hass = { language: "en" };
    expect(result.querySelector("p")?.textContent).toMatch(/Chatterbox/);
    expect(status.textContent).toBe("Furby answered: Gossip Queen!");
    expect(commands[0]?.hasAttribute("aria-disabled")).toBe(false);
    const other = parts(mount()).result;
    expect(other.querySelector("strong")?.textContent).toBe("Gossip Queen");
  });

  it("stops listening after the timeout, when hidden or when removed", async () => {
    vi.useFakeTimers();
    const card = mount();
    const { ask, status } = parts(card);
    const listen = async () => {
      ask.click();
      await vi.advanceTimersByTimeAsync(1);
      audio.source?.onended?.();
      await vi.advanceTimersByTimeAsync(1);
      return mic.instances.at(-1);
    };
    const first = await listen();
    expect(status.textContent).toMatch(/Listening/);
    await vi.advanceTimersByTimeAsync(20000);
    expect(status.textContent).toMatch(/No answer heard/);
    expect(first?.stops).toBeGreaterThan(0);

    const second = await listen();
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(1);
    expect(status.textContent).toMatch(/Listening/);
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(1);
    expect(status.textContent).toBe("Listening stopped.");
    expect(second?.stops).toBeGreaterThan(0);

    const third = await listen();
    card.remove();
    await vi.advanceTimersByTimeAsync(1);
    expect(third?.stops).toBeGreaterThan(0);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(status.textContent).toBe("Listening stopped.");
  });

  it("explains microphone failures without claiming an answer", async () => {
    const card = mount();
    const { ask, status } = parts(card);
    const diagnostics = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const cases: [Error, RegExp][] = [
      [new DOMException("no", "NotAllowedError"), /access was denied/],
      [new DOMException("no", "SecurityError"), /access was denied/],
      [new DOMException("no", "NotFoundError"), /No microphone/],
      [new DOMException("no", "NotReadableError"), /busy or unavailable/],
      [new DOMException("no", "NotSupportedError"), /needs HTTPS/],
      [new Error("boom"), /Could not play/],
      [new DOMException("stopped", "AbortError"), /^Listening stopped\.$/],
    ];
    for (const [error, message] of cases) {
      mic.startError = error;
      ask.click();
      await flush();
      expect(status.textContent).toMatch(message);
      expect(mic.instances.at(-1)?.stops).toBeGreaterThan(0);
      expect(ask.hasAttribute("aria-disabled")).toBe(false);
    }
    expect(diagnostics).toHaveBeenCalledTimes(cases.length - 1);
    expect(audio.source).toBeNull();
  });
});

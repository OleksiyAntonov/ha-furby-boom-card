// SPDX-FileCopyrightText: 2026 Oleksiy Antonov
// SPDX-License-Identifier: MIT

import { ComAirPlayer } from "./vendor/playroom/player";

const tag = "furby-boom-card";
const commands = [
  [350, "Feed", "Füttern"],
  [869, "Talk", "Sprechen"],
  [868, "Sing", "Singen"],
  [863, "Laugh", "Lachen"],
  [864, "Burp", "Rülpsen"],
  [862, "Sleep", "Schlafen"],
] as const;

const copy = {
  en: {
    hint: "Wake Furby and place it near this device. Start at a low speaker volume.",
    playing: "Playing command…",
    played: "Tone played. Check Furby for a reaction.",
    failed: "Could not play the command. Check audio output and try again.",
  },
  de: {
    hint: "Wecke Furby und stelle ihn neben dieses Gerät. Beginne mit niedriger Lautstärke.",
    playing: "Befehl wird abgespielt…",
    played: "Ton abgespielt. Achte auf Furbys Reaktion.",
    failed: "Ton konnte nicht abgespielt werden. Prüfe die Audioausgabe und versuche es erneut.",
  },
};

const player = new ComAirPlayer();

function required<T>(element: T | null): T {
  if (element === null) throw new Error("Furby Boom card template is incomplete.");
  return element;
}
let busy = false;

class FurbyBoomCard extends HTMLElement {
  private heading: HTMLHeadingElement;
  private hint: HTMLParagraphElement;
  private status: HTMLParagraphElement;
  private buttons: HTMLButtonElement[];
  private language: keyof typeof copy = "en";

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    // Static template only (NFR-CARD-001, NFR-CARD-003); dynamic text uses textContent.
    root.innerHTML = `
      <style>
        :host { display: block; min-width: 0; height: 100%; }
        ha-card {
          display: block;
          box-sizing: border-box;
          container-type: inline-size;
          height: 100%;
          color: var(--primary-text-color, #222);
        }
        /* Buttons stretch to fill a fixed-height host (wall-display grid cell or fullscreen phone). */
        .panel {
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: clamp(16px, 4cqi, 48px);
        }
        h2 { margin: 0; font-size: clamp(1.5rem, 5cqi, 3rem); overflow-wrap: anywhere; }
        .actions {
          flex: 1 1 auto;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          grid-auto-rows: minmax(min-content, 1fr);
          gap: clamp(10px, 2cqi, 24px);
        }
        /* Fullscreen leaves room for the mobile Back button above and the dock below. */
        :host([fullscreen]) { height: 100dvh; }
        :host([fullscreen]) ha-card { border: 0; border-radius: 0; }
        :host([fullscreen]) .panel {
          padding:
            calc(var(--furby-inset-top, 60px) + env(safe-area-inset-top, 0px))
            calc(16px + env(safe-area-inset-right, 0px))
            calc(var(--furby-inset-bottom, 72px) + env(safe-area-inset-bottom, 0px))
            calc(16px + env(safe-area-inset-left, 0px));
        }
        button {
          min-block-size: clamp(64px, 12cqi, 144px);
          border: 2px solid transparent;
          border-radius: 24px;
          background: var(--furby-button-background, #e9dbff);
          color: var(--furby-button-color, #241234);
          font: 700 clamp(1rem, 3cqi, 2rem) system-ui;
          overflow-wrap: anywhere;
          cursor: pointer;
        }
        button[aria-disabled="true"] { opacity: .65; cursor: wait; }
        button:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
        .status { min-block-size: 1.5em; margin-bottom: 0; }
        @container (min-width: 560px) { .actions { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
      </style>
      <ha-card>
        <section class="panel" aria-labelledby="title">
          <h2 id="title">Furby Boom</h2>
          <p class="hint"></p>
          <div class="actions"></div>
          <p class="status" role="status"></p>
        </section>
      </ha-card>`;
    this.heading = required(root.querySelector<HTMLHeadingElement>("h2"));
    this.hint = required(root.querySelector<HTMLParagraphElement>(".hint"));
    this.status = required(root.querySelector<HTMLParagraphElement>(".status"));
    const actions = required(root.querySelector<HTMLDivElement>(".actions"));
    this.buttons = commands.map(([command]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.addEventListener("click", () => void this.play(command));
      actions.append(button);
      return button;
    });
    this.updateLabels();
  }

  static getStubConfig() {
    return { title: "Furby Boom" };
  }

  // FR-CARD-005
  setConfig(config: unknown): void {
    if (!config || typeof config !== "object" || Array.isArray(config)) {
      throw new Error("Furby Boom card requires a configuration object.");
    }
    const title = "title" in config ? config.title : "Furby Boom";
    if (typeof title !== "string" || !title.trim()) {
      throw new Error("Furby Boom card title must be a non-empty string.");
    }
    const fullscreen = "fullscreen" in config ? config.fullscreen : false;
    if (typeof fullscreen !== "boolean") {
      throw new Error("Furby Boom card fullscreen must be true or false.");
    }
    this.heading.textContent = title;
    this.toggleAttribute("fullscreen", fullscreen);
  }

  // FR-CARD-004: German labels for a German frontend, English otherwise.
  set hass(hass: { language?: string; locale?: { language?: string } }) {
    const code = hass.locale?.language ?? hass.language ?? "";
    const language = /^de(?:-|$)/i.test(code) ? "de" : "en";
    if (language !== this.language) {
      this.language = language;
      this.updateLabels();
    }
  }

  getCardSize(): number {
    return 5;
  }

  private updateLabels(): void {
    this.hint.textContent = copy[this.language].hint;
    this.buttons.forEach((button, index) => {
      button.textContent = commands[index][this.language === "de" ? 2 : 1];
    });
  }

  // FR-CARD-002, FR-CARD-003; one module-level busy flag prevents overlapping playback.
  private async play(command: number): Promise<void> {
    if (busy) return;
    busy = true;
    const labels = copy[this.language];
    for (const button of this.buttons) button.setAttribute("aria-disabled", "true");
    this.status.textContent = labels.playing;
    try {
      // WebKit requires unlocking in the same task as the user's tap.
      player.unlock();
      await player.send(command);
      this.status.textContent = labels.played;
    } catch (error) {
      console.error("Furby Boom playback failed", error);
      this.status.textContent = labels.failed;
    } finally {
      for (const button of this.buttons) button.removeAttribute("aria-disabled");
      busy = false;
    }
  }
}

const haWindow = window as Window & {
  customCards?: { type: string; name: string; description: string }[];
};
// FR-CARD-001: idempotent registration.
if (!customElements.get(tag)) customElements.define(tag, FurbyBoomCard);
haWindow.customCards ??= [];
if (!haWindow.customCards.some((card) => card.type === tag)) {
  haWindow.customCards.push({
    type: tag,
    name: "Furby Boom",
    description: "Play ComAir commands from the dashboard device's speaker.",
  });
}

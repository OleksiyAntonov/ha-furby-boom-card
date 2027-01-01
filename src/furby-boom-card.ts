// SPDX-FileCopyrightText: 2026 Oleksiy Antonov
// SPDX-License-Identifier: MIT

import { ComAirPlayer } from "./vendor/playroom/player";
import { ComAirReceiver } from "./vendor/playroom/receiver";

const tag = "furby-boom-card";

type Language = "en" | "de";
/** Title and subtitle. */
type Text = readonly [string, string];
interface Command {
  readonly id: number;
  readonly icon: string;
  readonly en: Text;
  readonly de: Text;
}
interface Tab {
  readonly id: "tricks" | "food" | "music" | "mood";
  readonly icon: string;
  readonly en: string;
  readonly de: string;
  readonly commands: readonly Command[];
}

// FR-CARD-002, FR-CARD-006: the Furby's Playroom Kids commands, their emoji and tab order.
export const tabs: readonly Tab[] = [
  {
    id: "tricks", icon: "🤪", en: "Silly Tricks", de: "Quatsch-Tricks",
    commands: [
      { id: 865, icon: "💨", en: ["Furby Fart", "Toot toot!"], de: ["Furby-Pups", "Pup pup!"] },
      { id: 864, icon: "🫧", en: ["Giant Burp", "Excuse me!"], de: ["Riesenrülpser", "Verzeihung!"] },
      { id: 863, icon: "😂", en: ["Giggle & Laugh", "Hahaha!"], de: ["Kichern & Lachen", "Hahaha!"] },
      { id: 866, icon: "🐱", en: ["Happy Purr", "So cuddly!"], de: ["Zufriedenes Schnurren", "So kuschelig!"] },
      { id: 867, icon: "🤧", en: ["Big Sneeze", "Achoo!"], de: ["Großes Niesen", "Hatschi!"] },
      { id: 868, icon: "🎤", en: ["Sing a Song", "La la la!"], de: ["Lied singen", "La la la!"] },
      { id: 869, icon: "🗣️", en: ["Tell a Secret", "Chatterbox!"], de: ["Geheimnis erzählen", "Plaudertasche!"] },
      { id: 862, icon: "😴", en: ["Nap Time", "Go to sleep"], de: ["Schlafenszeit", "Ab ins Bett"] },
    ],
  },
  {
    id: "food", icon: "🍕", en: "Feed Furby", de: "Furby füttern",
    commands: [
      { id: 350, icon: "🍕", en: ["Pizza Party", "Yummy meal!"], de: ["Pizza-Party", "Leckeres Essen!"] },
      { id: 352, icon: "🍪", en: ["Cookie Snack", "Crunch crunch!"], de: ["Keks-Snack", "Knusper knusper!"] },
      { id: 353, icon: "🍌", en: ["Sweet Banana", "Soft & tasty"], de: ["Süße Banane", "Weich & lecker"] },
      { id: 354, icon: "🍝", en: ["Spaghetti", "Slurp it up!"], de: ["Spaghetti", "Schlürf sie auf!"] },
      { id: 355, icon: "🧃", en: ["Fruit Juice", "Gulp gulp gulp!"], de: ["Fruchtsaft", "Gluck gluck gluck!"] },
      { id: 356, icon: "🦴", en: ["Funny Bone", "Blehh! Not tasty"], de: ["Lustiger Knochen", "Bäh! Nicht lecker"] },
      { id: 358, icon: "🌶️", en: ["Spicy Pepper", "Hot hot hot!"], de: ["Scharfe Schote", "Heiß heiß heiß!"] },
      { id: 359, icon: "🥦", en: ["Big Veggie", "Eat your greens!"], de: ["Großes Gemüse", "Iss dein Gemüse!"] },
      { id: 372, icon: "🫘", en: ["Magic Beans", "Ooh la la!"], de: ["Zauberbohnen", "Oh là là!"] },
      { id: 417, icon: "🧻", en: ["Toilet Paper", "Hey! That's not food!"], de: ["Klopapier", "He! Das ist kein Essen!"] },
    ],
  },
  {
    id: "music", icon: "🎶", en: "Dance Party", de: "Tanzparty",
    commands: [
      { id: 721, icon: "🎵", en: ["Party Jam A", "Furby dance beat!"], de: ["Party-Jam A", "Furby-Tanzbeat!"] },
      { id: 722, icon: "🎷", en: ["Boogie Beat B", "Groovy tunes!"], de: ["Boogie-Beat B", "Coole Musik!"] },
      { id: 723, icon: "🎸", en: ["Rock Anthem C", "Guitar vibes!"], de: ["Rock-Hymne C", "Gitarrensound!"] },
      { id: 724, icon: "🪩", en: ["Disco Fever D", "Spin and dance!"], de: ["Disco-Fieber D", "Dreh dich und tanz!"] },
      { id: 889, icon: "🌟", en: ["Ahh-Tahoo!", "Special victory cheer!"], de: ["Ahh-Tahoo!", "Besonderer Siegesjubel!"] },
      { id: 718, icon: "🥱", en: ["Sleepy Yawn", "Yaaawn..."], de: ["Müdes Gähnen", "Gäähn..."] },
    ],
  },
  { id: "mood", icon: "🔮", en: "Furby Mood", de: "Furby-Laune", commands: [] },
];

/** FR-CARD-009: the mood question and the personality answers Furby reports (900 = none yet). */
export const MOOD_COMMAND = 813;
export const MOOD_TIMEOUT_MS = 20000;
const HIGHLIGHT_MS = 2200;
export const personalities: Readonly<Record<number, { icon: string; en: Text; de: Text }>> = {
  900: { icon: "🐣", en: ["Playful Furby", "Happy, curious, and loves playing songs and games!"], de: ["Verspielter Furby", "Fröhlich, neugierig und liebt Lieder und Spiele!"] },
  901: { icon: "👑", en: ["Princess Furby", "Loves sweet treats, royal pampering, and good manners!"], de: ["Prinzessin Furby", "Liebt Süßes, königliche Verwöhnung und gute Manieren!"] },
  902: { icon: "✨", en: ["Superstar Diva", "Loves the spotlight, loud singing, and big applause!"], de: ["Superstar-Diva", "Liebt das Rampenlicht, lautes Singen und großen Applaus!"] },
  903: { icon: "⚔️", en: ["Brave Warrior", "Karate chops and roars! Always ready for high adventure!"], de: ["Mutiger Krieger", "Karate und Gebrüll! Immer bereit für große Abenteuer!"] },
  904: { icon: "🃏", en: ["Silly Joker", "Loves laughs, funny noises, giggles, and silly pranks!"], de: ["Spaßvogel", "Liebt Lachen, lustige Geräusche, Kichern und Streiche!"] },
  905: { icon: "💅", en: ["Gossip Queen", "Chatterbox! Always has the latest news and secrets!"], de: ["Tratschkönigin", "Plaudertasche! Kennt immer die neuesten Nachrichten und Geheimnisse!"] },
  906: { icon: "🧸", en: ["Snuggleby", "Extra cuddly and loves warm, cozy hugs!"], de: ["Snuggleby", "Extra kuschelig und liebt warme, gemütliche Umarmungen!"] },
  907: { icon: "😼", en: ["Sassby", "A little bit sassy with a big personality!"], de: ["Sassby", "Ein bisschen frech, mit großer Persönlichkeit!"] },
  908: { icon: "😏", en: ["Scoffby", "Cheeky and full of playful teasing!"], de: ["Scoffby", "Vorlaut und voller verspielter Neckereien!"] },
  909: { icon: "😆", en: ["Chuckleby", "Can't stop giggling at everything!"], de: ["Chuckleby", "Kann über alles kichern und hört nicht mehr auf!"] },
  910: { icon: "💨", en: ["Gassby", "Toots and tummy rumbles are just part of the fun!"], de: ["Gassby", "Pupse und Bauchgrummeln gehören einfach zum Spaß!"] },
  911: { icon: "⏰", en: ["Lateby", "Always sleepy and running a little behind schedule!"], de: ["Lateby", "Immer müde und ein bisschen zu spät dran!"] },
};

const copy = {
  en: {
    tabs: "Furby commands",
    surprise: "Surprise Me!",
    hint: "Wake Furby and place it near this device. Start at a low speaker volume.",
    playing: (name: string) => `Playing “${name}”…`,
    played: "Tone played. Check Furby for a reaction.",
    failed: "Could not play the command. Check audio output and try again.",
    question: "How is Furby feeling?",
    ask: "Ask Furby's Mood",
    empty: "Furby hasn't told us its personality yet! Hold Furby close and tap the crystal.",
    note: "Experimental: after the question, the microphone listens for up to 20 seconds for Furby's answer. Nothing is recorded or saved.",
    microphone: "Starting the microphone…",
    listening: "Listening… hold Furby close to this device.",
    heard: (name: string) => `Furby answered: ${name}!`,
    noAnswer: "No answer heard. Hold Furby closer and try again.",
    stopped: "Listening stopped.",
    denied: "Microphone access was denied. Allow it in the app or browser settings and try again.",
    noMicrophone: "No microphone was found on this device.",
    micBusy: "The microphone is busy or unavailable.",
    unsupported: "This browser cannot listen for Furby (it needs HTTPS or the Companion app).",
  },
  de: {
    tabs: "Furby-Befehle",
    surprise: "Überrasch mich!",
    hint: "Wecke Furby und stelle ihn neben dieses Gerät. Beginne mit niedriger Lautstärke.",
    playing: (name: string) => `„${name}“ wird abgespielt…`,
    played: "Ton abgespielt. Achte auf Furbys Reaktion.",
    failed: "Ton konnte nicht abgespielt werden. Prüfe die Audioausgabe und versuche es erneut.",
    question: "Wie fühlt sich Furby?",
    ask: "Furbys Laune fragen",
    empty: "Furby hat uns seine Persönlichkeit noch nicht verraten! Halte Furby nah ans Gerät und tippe auf die Kristallkugel.",
    note: "Experimentell: Nach der Frage hört das Mikrofon bis zu 20 Sekunden auf Furbys Antwort. Nichts wird aufgenommen oder gespeichert.",
    microphone: "Mikrofon wird gestartet…",
    listening: "Höre zu… halte Furby nah an dieses Gerät.",
    heard: (name: string) => `Furby hat geantwortet: ${name}!`,
    noAnswer: "Keine Antwort gehört. Halte Furby näher und versuche es erneut.",
    stopped: "Zuhören beendet.",
    denied: "Der Mikrofonzugriff wurde verweigert. Erlaube ihn in den App- oder Browsereinstellungen und versuche es erneut.",
    noMicrophone: "Auf diesem Gerät wurde kein Mikrofon gefunden.",
    micBusy: "Das Mikrofon ist belegt oder nicht verfügbar.",
    unsupported: "Dieser Browser kann nicht auf Furby hören (HTTPS oder die Companion-App nötig).",
  },
};
type Copy = (typeof copy)["en"];
type StatusKey = { [K in keyof Copy]: Copy[K] extends string ? K : never }[keyof Copy];
type NamedStatusKey = "playing" | "heard";

/** Visual editor label and helper per option; Home Assistant mirrors its language in `<html lang>`. */
const editor = {
  en: {
    title: ["Title", "Card heading. Leave empty for “Furby Boom”."],
    fullscreen: ["Fullscreen", "Fill the screen height without a frame, leaving room for a Back button and a navigation dock."],
  },
  de: {
    title: ["Titel", "Kartenüberschrift. Leer lassen für „Furby Boom“."],
    fullscreen: ["Vollbild", "Füllt die Bildschirmhöhe ohne Rahmen und lässt Platz für eine Zurück-Taste und eine Navigationsleiste."],
  },
} satisfies Record<Language, Record<string, Text>>;

function editorText(name: string): Text | undefined {
  const texts: Record<string, Text> = editor[/^de(?:-|$)/i.test(document.documentElement.lang) ? "de" : "en"];
  return texts[name];
}

// FR-CARD-005: an option left empty in the visual editor (undefined) falls back to its default.
function parseConfig(config: unknown): { title: string; fullscreen: boolean } {
  if (!config || typeof config !== "object" || Array.isArray(config)) {
    throw new Error("Furby Boom card requires a configuration object.");
  }
  const { title = "Furby Boom", fullscreen = false } = config as { title?: unknown; fullscreen?: unknown };
  if (typeof title !== "string" || !title.trim()) {
    throw new Error("Furby Boom card title must be a non-empty string.");
  }
  if (typeof fullscreen !== "boolean") {
    throw new Error("Furby Boom card fullscreen must be true or false.");
  }
  return { title, fullscreen };
}

const player = new ComAirPlayer();
// The receiver ignores our own outgoing tones (speaker bleed-through) while they play.
let listening: ComAirReceiver | undefined;
player.onPlaybackChange((playing) => { listening?.setMuted(playing); });
let busy = false;
// FR-CARD-009: the last answer stays visible until the page is reloaded.
let lastPersonality: number | undefined;

function required<T>(element: T | null): T {
  if (element === null) throw new Error("Furby Boom card template is incomplete.");
  return element;
}

function element<K extends keyof HTMLElementTagNameMap>(name: K, className = "", text = ""): HTMLElementTagNameMap[K] {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function icon(emoji: string): HTMLSpanElement {
  const node = element("span", "icon", emoji);
  node.setAttribute("aria-hidden", "true");
  return node;
}

function microphoneError(error: unknown): StatusKey | undefined {
  switch (error instanceof DOMException ? error.name : "") {
    case "AbortError":
      return undefined;
    case "NotAllowedError":
    case "PermissionDeniedError":
    case "SecurityError":
      return "denied";
    case "NotFoundError":
    case "DevicesNotFoundError":
      return "noMicrophone";
    case "NotReadableError":
      return "micBusy";
    case "NotSupportedError":
      return "unsupported";
    default:
      return "failed";
  }
}

interface CommandControl {
  command: Command;
  button: HTMLButtonElement;
  label: HTMLSpanElement;
  sub: HTMLSpanElement;
}

class FurbyBoomCard extends HTMLElement {
  private panelSection: HTMLElement;
  private fullscreenConfig = false;
  private previewMode = false;
  private heading: HTMLHeadingElement;
  private status: HTMLParagraphElement;
  private tablist: HTMLDivElement;
  private tabButtons: HTMLButtonElement[] = [];
  private tabLabels: HTMLSpanElement[] = [];
  private panels: HTMLDivElement[] = [];
  private controls: CommandControl[] = [];
  private surpriseButton: HTMLButtonElement;
  private surpriseLabel: HTMLSpanElement;
  private question: HTMLHeadingElement;
  private askButton: HTMLButtonElement;
  private askLabel: HTMLSpanElement;
  private resultIcon: HTMLSpanElement;
  private resultTitle: HTMLElement;
  private resultText: HTMLParagraphElement;
  private note: HTMLParagraphElement;
  private language: Language = "en";
  private selected = 0;
  private statusKey: StatusKey | NamedStatusKey = "hint";
  private statusName: Text | undefined;
  private highlightTimer: ReturnType<typeof setTimeout> | undefined;
  private cancelMood: (() => void) | undefined;
  private viewObserver: ResizeObserver | undefined;
  private readonly onViewResize = () => {
    this.applyViewBounds();
  };
  private readonly onVisibilityChange = () => {
    if (document.visibilityState === "hidden") this.cancelMood?.();
  };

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
        /* Each container-relative size follows a viewport-based fallback for browsers without container
           queries (iOS 15 Safari, NFR-CARD-005); they drop the container-relative declaration and keep the fallback. */
        .panel {
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: clamp(12px, 3vw, 40px);
          padding: clamp(12px, 3cqi, 40px);
          gap: clamp(8px, 1.5vw, 20px);
          gap: clamp(8px, 1.5cqi, 20px);
        }
        /* The header and tabs keep their height; only the command panels shrink and scroll. */
        header { flex: none; display: flex; align-items: center; gap: 12px; min-block-size: 44px; }
        h2 { flex: 1 1 auto; min-inline-size: 0; margin: 0; font-size: clamp(1.5rem, 5vw, 3rem); font-size: clamp(1.5rem, 5cqi, 3rem); line-height: 1.1; overflow-wrap: break-word; }
        /* Fullscreen pins the card to the dashboard view, like the fixed mobile Back button and
           dock: the title shares the Back button's row and the status stays above the dock. */
        :host([fullscreen]) {
          position: fixed;
          inset: 0;
          z-index: 1;
          left: var(--furby-view-left, 0px);
          right: var(--furby-view-right, 0px);
          height: auto;
        }
        :host([fullscreen]) ha-card { border: 0; border-radius: 0; }
        :host([fullscreen]) .panel {
          padding:
            calc(var(--furby-inset-top, 8px) + env(safe-area-inset-top, 0px))
            calc(16px + max(0px, env(safe-area-inset-right, 0px) - var(--furby-view-right, 0px)))
            calc(var(--furby-inset-bottom, 72px) + env(safe-area-inset-bottom, 0px))
            calc(16px + max(0px, env(safe-area-inset-left, 0px) - var(--furby-view-left, 0px)));
        }
        /* NFR-CARD-003: the end inset keeps Surprise Me out of the top-end corner, where the iOS
           Companion app can draw its kiosk-settings button. */
        :host([fullscreen]) header {
          padding-inline-start: var(--furby-inset-start, 44px);
          padding-inline-end: var(--furby-inset-end, 44px);
        }
        button {
          box-sizing: border-box;
          min-block-size: 64px;
          min-inline-size: 0;
          padding: 6px;
          border: 2px solid var(--furby-button-background, #e9dbff);
          border-radius: 20px;
          background: var(--furby-button-background, #e9dbff);
          color: var(--furby-button-color, #241234);
          font: 700 clamp(.8rem, 2.4vw, 1.6rem) / 1.15 system-ui;
          font: 700 clamp(.8rem, 2.4cqi, 1.6rem) / 1.15 system-ui;
          text-align: center;
          /* Hyphenate whole words (the panel carries the card language) instead of splitting them anywhere. */
          overflow-wrap: break-word;
          -webkit-hyphens: auto;
          hyphens: auto;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }
        button[aria-disabled="true"] { opacity: .65; cursor: wait; }
        button:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
        .icon { line-height: 1; }
        /* FR-CARD-008: Surprise Me sits at the top, beside the title. */
        .surprise { flex: 0 1 auto; flex-direction: row; gap: 8px; padding-inline: 16px; }
        .surprise .icon { font-size: clamp(1.5rem, 5vw, 2.5rem); font-size: clamp(1.5rem, 5cqi, 2.5rem); }
        /* FR-CARD-007: the row below selects the command category. */
        .bar { flex: none; display: flex; }
        [role="tablist"] {
          flex: 1 1 0;
          min-inline-size: 0;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: clamp(8px, 1.5vw, 20px);
          gap: clamp(8px, 1.5cqi, 20px);
        }
        [role="tab"] { background: transparent; color: inherit; }
        [role="tab"][aria-selected="true"] { background: var(--furby-button-background, #e9dbff); color: var(--furby-button-color, #241234); }
        .bar .icon { font-size: clamp(1.5rem, 6vw, 3rem); font-size: clamp(1.5rem, 6cqi, 3rem); }
        .panels { flex: 1 1 auto; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; }
        [role="tabpanel"] { box-sizing: border-box; min-block-size: 100%; }
        [role="tabpanel"][hidden] { display: none; }
        /* Buttons stretch to fill a fixed-height host (wall-display grid cell or fullscreen phone). */
        .grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          grid-auto-rows: minmax(min-content, 1fr);
          gap: clamp(8px, 1.5vw, 20px);
          gap: clamp(8px, 1.5cqi, 20px);
        }
        /* Large icons for children (FR-CARD-006), capped by the viewport height (NFR-CARD-003). */
        .command .icon { font-size: min(clamp(2.25rem, 12vw, 5.5rem), 10vh); font-size: min(clamp(2.25rem, 12cqi, 5.5rem), 10vh); }
        .sub { display: none; font-weight: 500; font-size: .8em; opacity: .85; }
        .picked { outline: 4px solid currentColor; outline-offset: 2px; animation: furby-pop .55s ease-in-out 3; }
        @keyframes furby-pop { 50% { transform: scale(1.06); } }
        @media (prefers-reduced-motion: reduce) { .picked { animation: none; } }
        .mood {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          justify-items: center;
          align-content: center;
          gap: clamp(8px, 1.5vw, 20px);
          gap: clamp(8px, 1.5cqi, 20px);
          text-align: center;
        }
        .mood h3 { margin: 0; font-size: clamp(1.1rem, 4vw, 2rem); font-size: clamp(1.1rem, 4cqi, 2rem); }
        .ask { inline-size: min(100%, 360px); padding: 8px 24px; }
        .ask .icon { font-size: min(clamp(2.5rem, 12vw, 5rem), 12vh); font-size: min(clamp(2.5rem, 12cqi, 5rem), 12vh); }
        .result { display: flex; flex-direction: column; align-items: center; gap: 4px; }
        .result .icon { font-size: min(clamp(3rem, 16vw, 7rem), 16vh); font-size: min(clamp(3rem, 16cqi, 7rem), 16vh); }
        .result strong { font-size: clamp(1.1rem, 4vw, 2rem); font-size: clamp(1.1rem, 4cqi, 2rem); }
        .result p, .note { margin: 0; }
        .note { font-size: .85em; opacity: .8; }
        .status { min-block-size: 1.5em; margin: 0; }
        @container (min-width: 560px) {
          .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
          .sub { display: block; }
          .mood { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .mood h3, .mood .note { grid-column: 1 / -1; }
        }
        @container (min-width: 900px) { .grid { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
        @supports not (container-type: inline-size) {
          @media (min-width: 560px) {
            .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
            .sub { display: block; }
            .mood { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            .mood h3, .mood .note { grid-column: 1 / -1; }
          }
          @media (min-width: 900px) { .grid { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
        }
        /* Low landscape phones: icons beside labels in the top row and five command columns keep
           everything above the dock (NFR-CARD-003). */
        @media (orientation: landscape) and (max-height: 500px) {
          .bar button { flex-direction: row; }
          .grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
          .sub { display: none; }
        }
      </style>
      <ha-card>
        <section class="panel" aria-labelledby="title">
          <header><h2 id="title">Furby Boom</h2></header>
          <div class="bar"><div role="tablist"></div></div>
          <div class="panels"></div>
          <p class="status" role="status"></p>
        </section>
      </ha-card>`;
    this.panelSection = required(root.querySelector<HTMLElement>(".panel"));
    this.heading = required(root.querySelector<HTMLHeadingElement>("h2"));
    this.status = required(root.querySelector<HTMLParagraphElement>(".status"));
    this.tablist = required(root.querySelector<HTMLDivElement>('[role="tablist"]'));
    const header = required(root.querySelector<HTMLElement>("header"));
    const panels = required(root.querySelector<HTMLDivElement>(".panels"));

    tabs.forEach((tab, index) => {
      const button = element("button");
      button.type = "button";
      button.id = `tab-${tab.id}`;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-controls", `panel-${tab.id}`);
      const label = element("span", "label");
      button.append(icon(tab.icon), label);
      button.addEventListener("click", () => { this.select(index); });
      button.addEventListener("keydown", (event) => { this.onTabKey(event, index); });
      this.tablist.append(button);
      this.tabButtons.push(button);
      this.tabLabels.push(label);

      const panel = element("div");
      panel.id = `panel-${tab.id}`;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", button.id);
      panel.append(tab.id === "mood" ? this.moodView() : this.commandGrid(tab));
      panels.append(panel);
      this.panels.push(panel);
    });

    this.surpriseButton = element("button", "surprise");
    this.surpriseButton.type = "button";
    this.surpriseLabel = element("span", "label");
    this.surpriseButton.append(icon("🎲"), this.surpriseLabel);
    this.surpriseButton.addEventListener("click", () => { this.surprise(); });
    header.append(this.surpriseButton);

    this.question = required(root.querySelector<HTMLHeadingElement>(".mood h3"));
    this.askButton = required(root.querySelector<HTMLButtonElement>(".ask"));
    this.askLabel = required(this.askButton.querySelector<HTMLSpanElement>(".label"));
    this.resultIcon = required(root.querySelector<HTMLSpanElement>(".result .icon"));
    this.resultTitle = required(root.querySelector<HTMLElement>(".result strong"));
    this.resultText = required(root.querySelector<HTMLParagraphElement>(".result p"));
    this.note = required(root.querySelector<HTMLParagraphElement>(".note"));
    this.select(0, false);
    this.updateLabels();
  }

  private commandGrid(tab: Tab): HTMLDivElement {
    const grid = element("div", "grid");
    for (const command of tab.commands) {
      const button = element("button", "command");
      button.type = "button";
      button.dataset.command = String(command.id);
      const label = element("span", "label");
      const sub = element("span", "sub");
      button.append(icon(command.icon), label, sub);
      button.addEventListener("click", () => void this.play(command));
      grid.append(button);
      this.controls.push({ command, button, label, sub });
    }
    return grid;
  }

  private moodView(): HTMLDivElement {
    const view = element("div", "mood");
    const ask = element("button", "ask");
    ask.type = "button";
    ask.append(icon("🔮"), element("span", "label"));
    ask.addEventListener("click", () => void this.askMood());
    const result = element("div", "result");
    result.append(icon("💭"), element("strong"), element("p"));
    view.append(element("h3"), ask, result, element("p", "note"));
    return view;
  }

  static getStubConfig() {
    return { title: "Furby Boom" };
  }

  // FR-CARD-010: Home Assistant renders this form as the visual card editor.
  static getConfigForm() {
    return {
      schema: [
        { name: "title", selector: { text: {} } },
        { name: "fullscreen", selector: { boolean: {} } },
      ],
      computeLabel: (schema: { name: string }) => editorText(schema.name)?.[0],
      computeHelper: (schema: { name: string }) => editorText(schema.name)?.[1],
      assertConfig: (config: unknown) => { parseConfig(config); },
    };
  }

  // FR-CARD-005
  setConfig(config: unknown): void {
    const { title, fullscreen } = parseConfig(config);
    this.heading.textContent = title;
    this.fullscreenConfig = fullscreen;
    this.applyFullscreen();
  }

  // FR-CARD-010: Home Assistant sets `preview` (and the legacy `editMode`) in the card editor and in
  // dashboard edit mode; a fullscreen card would cover the editor there, so it stays a framed card.
  set preview(preview: boolean) {
    this.previewMode = preview;
    this.applyFullscreen();
  }

  set editMode(editMode: boolean) {
    this.preview = editMode;
  }

  private applyFullscreen(): void {
    this.toggleAttribute("fullscreen", this.fullscreenConfig && !this.previewMode);
    this.trackViewBounds();
  }

  connectedCallback(): void {
    this.trackViewBounds();
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  // CON-CARD-002: leaving the page or hiding the app always releases the microphone.
  disconnectedCallback(): void {
    this.untrackViewBounds();
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    this.cancelMood?.();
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
    return 8;
  }

  private updateLabels(): void {
    const labels = copy[this.language];
    this.panelSection.lang = this.language;
    this.tablist.setAttribute("aria-label", labels.tabs);
    tabs.forEach((tab, index) => { (this.tabLabels[index]).textContent = tab[this.language]; });
    for (const { command, label, sub } of this.controls) {
      [label.textContent, sub.textContent] = command[this.language];
    }
    this.surpriseLabel.textContent = labels.surprise;
    this.question.textContent = labels.question;
    this.askLabel.textContent = labels.ask;
    this.note.textContent = labels.note;
    this.renderPersonality();
    this.renderStatus();
  }

  private renderPersonality(): void {
    const personality = lastPersonality === undefined ? undefined : personalities[lastPersonality];
    this.resultIcon.textContent = personality?.icon ?? "💭";
    this.resultTitle.textContent = personality?.[this.language][0] ?? "";
    this.resultTitle.hidden = !personality;
    this.resultText.textContent = personality?.[this.language][1] ?? copy[this.language].empty;
  }

  private say(key: StatusKey | NamedStatusKey, name?: Text): void {
    this.statusKey = key;
    this.statusName = name;
    this.renderStatus();
  }

  private renderStatus(): void {
    const labels = copy[this.language];
    const key = this.statusKey;
    const name = this.statusName?.[this.language === "de" ? 1 : 0];
    this.status.textContent = key === "playing" || key === "heard" ? labels[key](name ?? "") : labels[key];
  }

  // FR-CARD-007: tabs with roving focus; arrow keys, Home and End move between them.
  private select(index: number, focus = false): void {
    this.selected = index;
    this.tabButtons.forEach((button, current) => {
      const active = current === index;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
      (this.panels[current]).hidden = !active;
    });
    if (focus) this.tabButtons[index]?.focus();
  }

  private onTabKey(event: KeyboardEvent, index: number): void {
    const count = tabs.length;
    const target = { ArrowRight: index + 1, ArrowLeft: index - 1 + count, Home: 0, End: count - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    this.select(target % count, true);
  }

  private setBusy(state: boolean): void {
    busy = state;
    const buttons = [...this.controls.map(({ button }) => button), this.surpriseButton, this.askButton];
    for (const button of buttons) {
      if (state) button.setAttribute("aria-disabled", "true");
      else button.removeAttribute("aria-disabled");
    }
  }

  // FR-CARD-008: a uniformly random command from every tab; its tab opens and its button is highlighted.
  private surprise(): void {
    if (busy) return;
    const choices = this.controls;
    const control = choices[Math.floor(Math.random() * choices.length)];
    this.select(tabs.findIndex((tab) => tab.commands.includes(control.command)));
    clearTimeout(this.highlightTimer);
    for (const { button } of this.controls) button.classList.remove("picked");
    control.button.classList.add("picked");
    control.button.scrollIntoView({ block: "nearest" });
    this.highlightTimer = setTimeout(() => { control.button.classList.remove("picked"); }, HIGHLIGHT_MS);
    void this.play(control.command);
  }

  // FR-CARD-002, FR-CARD-003; one module-level busy flag prevents overlapping playback.
  private async play(command: Command): Promise<void> {
    if (busy) return;
    this.setBusy(true);
    this.say("playing", [command.en[0], command.de[0]]);
    try {
      // WebKit requires unlocking in the same task as the user's tap.
      player.unlock();
      await player.send(command.id);
      this.say("played");
    } catch (error) {
      console.error("Furby Boom playback failed", error);
      this.say("failed");
    } finally {
      this.setBusy(false);
    }
  }

  // FR-CARD-009, CON-CARD-002: listen only after this tap and only until the answer, a timeout or cancellation.
  private async askMood(): Promise<void> {
    if (busy) return;
    this.setBusy(true);
    const receiver = new ComAirReceiver();
    let settle: (outcome: number | "timeout" | "cancelled") => void = () => undefined;
    const outcome = new Promise<number | "timeout" | "cancelled">((resolve) => { settle = resolve; });
    let timer: ReturnType<typeof setTimeout> | undefined;
    receiver.onCommand(({ command }) => {
      if (command in personalities) settle(command);
    });
    this.cancelMood = () => {
      receiver.stop();
      settle("cancelled");
    };
    try {
      player.unlock();
      this.say("microphone");
      await receiver.start();
      listening = receiver;
      const mood = tabs[3];
      this.say("playing", [mood.en, mood.de]);
      await player.send(MOOD_COMMAND);
      this.say("listening");
      timer = setTimeout(() => { settle("timeout"); }, MOOD_TIMEOUT_MS);
      const result = await outcome;
      if (result === "cancelled") {
        this.say("stopped");
      } else if (result === "timeout") {
        this.say("noAnswer");
      } else {
        lastPersonality = result;
        this.renderPersonality();
        const personality = personalities[result];
        this.say("heard", [personality.en[0], personality.de[0]]);
      }
    } catch (error) {
      const key = microphoneError(error);
      if (key) console.error("Furby Boom mood check failed", error);
      this.say(key ?? "stopped");
    } finally {
      clearTimeout(timer);
      receiver.stop();
      if (listening === receiver) listening = undefined;
      this.cancelMood = undefined;
      this.setBusy(false);
    }
  }

  // NFR-CARD-003: a fixed card would cover a visible Home Assistant sidebar, so follow the view's edges.
  private viewContainer(): Element | undefined {
    const root = this.getRootNode();
    return this.parentElement ?? (root instanceof ShadowRoot ? root.host : undefined);
  }

  private trackViewBounds(): void {
    const container = this.hasAttribute("fullscreen") && this.isConnected ? this.viewContainer() : undefined;
    if (!container) {
      this.untrackViewBounds();
      return;
    }
    if (!this.viewObserver) {
      this.viewObserver = new ResizeObserver(this.onViewResize);
      this.viewObserver.observe(container);
      window.addEventListener("resize", this.onViewResize);
    }
    this.applyViewBounds();
  }

  private untrackViewBounds(): void {
    if (this.viewObserver) {
      this.viewObserver.disconnect();
      this.viewObserver = undefined;
      window.removeEventListener("resize", this.onViewResize);
    }
    this.style.removeProperty("--furby-view-left");
    this.style.removeProperty("--furby-view-right");
  }

  private applyViewBounds(): void {
    const bounds = this.viewContainer()?.getBoundingClientRect();
    if (!bounds || bounds.width <= 0) {
      this.style.removeProperty("--furby-view-left");
      this.style.removeProperty("--furby-view-right");
      return;
    }
    const viewport = document.documentElement.clientWidth;
    this.style.setProperty("--furby-view-left", `${String(Math.max(0, Math.round(bounds.left)))}px`);
    this.style.setProperty("--furby-view-right", `${String(Math.max(0, Math.round(viewport - bounds.right)))}px`);
  }
}

const haWindow = window as Window & {
  customCards?: { type: string; name: string; description: string; preview?: boolean; documentationURL?: string }[];
};
// FR-CARD-001: idempotent registration.
if (!customElements.get(tag)) customElements.define(tag, FurbyBoomCard);
haWindow.customCards ??= [];
if (!haWindow.customCards.some((card) => card.type === tag)) {
  haWindow.customCards.push({
    type: tag,
    name: "Furby Boom",
    description: "Play Furby's Playroom ComAir commands from the dashboard device's speaker and ask Furby's mood.",
    preview: true,
    documentationURL: "https://oleksiyantonov.github.io/ha-furby-boom-card/usage.html",
  });
}

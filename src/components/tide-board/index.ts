import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, linesOf, localDigits, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.fs-tdb { display: grid; gap: 18px; padding: clamp(20px, 4vw, 36px); border-radius: 28px; background: var(--card); }
.fs-tdb-days { display: flex; flex-wrap: wrap; gap: 6px; }
.fs-tdb-days button { padding: 8px 16px; border: 1px solid var(--line); border-radius: 12px; background: none; color: var(--ink); font: inherit; font-weight: 700; cursor: pointer; }
.fs-tdb-days button.is-on { background: var(--ink); border-color: var(--ink); color: var(--page); }
.fs-tdb-bars { display: flex; align-items: flex-end; gap: 10px; height: 200px; padding-bottom: 4px; border-bottom: 2px solid var(--line); }
.fs-tdb-bars div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 6px; height: 100%; }
.fs-tdb-bars i { width: 100%; max-width: 60px; height: calc(var(--h) * 160px); border-radius: 12px 12px 0 0; background: linear-gradient(180deg, #6cc1cb, #0a7d8c); }
.fs-tdb-bars div.is-best i { background: linear-gradient(180deg, #ffb07c, #ff7b39); }
.fs-tdb-bars small { font: 700 .76rem/1 ui-monospace, monospace; }
.fs-tdb-note { color: var(--ink-soft); }`;

export default class TideBoard extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private at = 0;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-tide-board", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items").map((row) => ({ day: localizedString(row.day), slots: linesOf(String(row.slots || "")).map((line) => { const [time, level, best] = line.split("|"); return { time: (time || "").trim(), level: Math.max(0.05, Math.min(1, Number(level) || 0.5)), best: (best || "").trim() === "*" }; }), note: localizedString(row.note) })).filter((row) => row.day);
    const at = Math.min(this.at, Math.max(0, items.length - 1));
    const item = items[at];
    return html`<section id="tides" class=${`fs-root fs-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap">
        ${heading(cfg)}
        ${item ? html`<div class="fs-tdb fs-rev">
          <div class="fs-tdb-days" role="tablist">${items.map((row, i) => html`<button type="button" role="tab" aria-selected=${i === at ? "true" : "false"} class=${i === at ? "is-on" : ""} @click=${() => { this.at = i; }}>${row.day}</button>`)}</div>
          <div class="fs-tdb-bars" aria-live="polite">${item.slots.map((slot) => html`<div class=${slot.best ? "is-best" : ""}><i style=${`--h:${slot.level}`}></i><small>${localDigits(slot.time)}</small></div>`)}</div>
          ${item.note ? html`<p class="fs-tdb-note">${item.note}</p>` : nothing}
        </div>` : emptyCopy()}
      </div>
    </section>`;
  }
}

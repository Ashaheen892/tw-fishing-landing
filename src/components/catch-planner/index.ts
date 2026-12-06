import { html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, img, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.fs-cp-fish { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-bottom: 24px; }
.fs-cp-fish button { display: grid; justify-items: center; gap: 6px; padding: 12px 18px; border: 2px solid var(--line); border-radius: 18px; background: var(--card); color: var(--ink); font: inherit; font-weight: 700; cursor: pointer; }
.fs-cp-fish button i { width: 46px; height: 20px; background: currentColor; clip-path: polygon(0 50%, 18% 0, 70% 0, 82% 30%, 100% 0, 100% 100%, 82% 70%, 70% 100%, 18% 100%); }
.fs-cp-fish button.is-on { border-color: var(--accent); color: var(--accent); }
.fs-cp { display: grid; gap: 0; border-radius: 26px; overflow: hidden; background: var(--card); }
@container (min-width: 860px) { .fs-cp { grid-template-columns: 1fr 1.2fr; } }
.fs-cp figure { min-height: 280px; background: var(--soft); }
.fs-cp img { width: 100%; height: 100%; object-fit: cover; }
.fs-cp-kit { display: grid; gap: 0; align-content: center; padding: clamp(18px, 3vw, 30px); }
.fs-cp-kit div { display: grid; grid-template-columns: 120px 1fr; gap: 12px; padding: 12px 0; border-bottom: 1px dashed var(--line); }
.fs-cp-kit dt { color: var(--muted); font-weight: 700; }
.fs-cp-kit dd { margin: 0; font-weight: 700; }`;

export default class CatchPlanner extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private at = 0;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-catch-planner", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items").map((row) => ({ name: localizedString(row.name), rod: localizedString(row.rod), line: localizedString(row.line), bait: localizedString(row.bait), season: localizedString(row.season), image: row.image })).filter((row) => row.name);
    const at = Math.min(this.at, Math.max(0, items.length - 1));
    const item = items[at];
    const rowsOut = item ? [[t({ ar: "السنارة", en: "Rod" }), item.rod], [t({ ar: "الخيط", en: "Line" }), item.line], [t({ ar: "الطُعم", en: "Bait" }), item.bait], [t({ ar: "الموسم", en: "Season" }), item.season]].filter(([, v]) => v) : [];
    return html`<section id="plan" class=${`fs-root fs-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap">
        ${heading(cfg)}
        ${item ? html`<div class="fs-cp-fish fs-rev" role="tablist">${items.map((row, i) => html`<button type="button" role="tab" aria-selected=${i === at ? "true" : "false"} class=${i === at ? "is-on" : ""} @click=${() => { this.at = i; }}><i aria-hidden="true"></i>${row.name}</button>`)}</div>
        <div class="fs-cp fs-rev" style="--i:1" role="tabpanel"><figure>${img(item.image, item.name)}</figure><div class="fs-cp-kit"><dl>${rowsOut.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl><div style="border:0;display:block;margin-top:16px">${renderCta(cfg.button, String(cfg.url || ""))}</div></div></div>` : emptyCopy()}
      </div>
    </section>`;
  }
}

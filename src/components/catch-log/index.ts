import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, numOf, localDigits, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.fs-cl { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px; }
.fs-cl-card { display: grid; gap: 10px; padding: 22px; border-radius: 24px; background: var(--card); border-top: 6px solid var(--accent); }
.fs-cl-size { display: flex; align-items: baseline; gap: 8px; color: var(--accent); }
.fs-cl-size b { font-size: 2rem; font-weight: 800; line-height: 1; }
.fs-cl-card cite { font-style: normal; font-weight: 700; color: var(--muted); }`;

export default class CatchLog extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-catch-log", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items").map((row) => ({ text: localizedString(row.text), name: localizedString(row.name), fish: localizedString(row.fish), kg: numOf(row.kg) })).filter((row) => row.text);
    return html`<section id="catches" class=${`fs-root fs-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="fs-cl">${items.map((row, i) => html`<blockquote class="fs-cl-card fs-rev" style=${`--i:${i % 3}`}>${row.kg ? html`<span class="fs-cl-size"><b>${localDigits(row.kg)}</b>${t({ ar: "كغ", en: "kg" })} · ${row.fish}</span>` : nothing}<p>${row.text}</p><cite>${row.name}</cite></blockquote>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}

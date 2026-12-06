import { html, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, flag, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, localDigits, emptyCopy } from "../../utils/ui.js";
import { countUp } from "../../utils/count.js";
import { mount } from "../../utils/section.js";

const css = `.fs-dp { display: grid; gap: 0; max-width: 760px; margin-inline: auto; padding: 10px 24px; border-radius: 26px; background: linear-gradient(180deg, #6cc1cb, #0a7d8c 60%, #0d2a33); color: #fff; }
.fs-dp-row { display: grid; grid-template-columns: 70px 1fr auto; gap: 16px; align-items: center; padding: 16px 0; border-bottom: 1px dashed rgba(255,255,255,.35); }
.fs-dp-row:last-child { border-bottom: 0; }
.fs-dp-row em { font: 700 .76rem/1 ui-monospace, monospace; font-style: normal; opacity: .75; }
.fs-dp-row b { font-size: 2rem; font-weight: 800; }`;

export default class FishDepth extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  private stopCount = () => {};
  protected updated() {
    const cfg = getConfig(this.config);
    if (cfg.count_up !== undefined && cfg.count_up !== "" && !flag(cfg.count_up)) return;
    this.stopCount();
    this.stopCount = countUp(this, ".fs-dp-row b");
  }

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-fish-depth", css);
  }

  disconnectedCallback() {
    this.stop();
    this.stopCount();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ value: localizedString(row.value), label: localizedString(row.label) }))
      .filter((row) => row.value);
    return html`<section id="stats" class=${`fs-root fs-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="fs-dp fs-rev">${items.map((row, at) => html`<div class="fs-dp-row"><em>${localDigits(-(at + 1) * 10)} ${t({ ar: "م", en: "m" })}</em><span>${row.label}</span><b .textContent=${row.value}></b></div>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}

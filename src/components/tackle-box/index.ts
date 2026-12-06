import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, img, numOf, priceText, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.fs-tb { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 8px; padding: 12px; border-radius: 20px; background: #d9e6e8; box-shadow: inset 0 0 0 6px #b8cdd0; }
.fs-tb-cell { display: grid; gap: 6px; padding: 10px 10px 14px; border-radius: 12px; background: #f4f9fa; box-shadow: inset 0 -4px 0 rgba(0,0,0,.06); color: #0d2a33; text-align: center; }
.fs-tb-cell figure { aspect-ratio: 1; border-radius: 8px; overflow: hidden; background: #e3eef0; }
.fs-tb-cell img { width: 100%; height: 100%; object-fit: cover; }
.fs-tb-cell b { font-size: 1rem; }
.fs-tb-cell small { color: #5b7a82; }
.fs-tb-cell strong { color: #0a7d8c; }`;

export default class TackleBox extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-tackle-box", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items").map((row) => ({ name: localizedString(row.name), note: localizedString(row.note), price: numOf(row.price), image: row.image })).filter((row) => row.name);
    return html`<section id="tackle" class=${`fs-root fs-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="fs-tb fs-rev">${items.map((row) => html`<article class="fs-tb-cell"><figure>${img(row.image, row.name)}</figure><b>${row.name}</b>${row.note ? html`<small>${row.note}</small>` : nothing}${row.price ? html`<strong>${priceText(row.price)}</strong>` : nothing}</article>`)}</div>
        <div style="text-align:center;margin-top:22px">${renderCta(cfg.button, String(cfg.url || ""))}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}

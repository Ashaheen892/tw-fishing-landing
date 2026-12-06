import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, linkHref } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { rows, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.fs-cw { display: grid; gap: 24px; }
@container (min-width: 880px) { .fs-cw { grid-template-columns: 1fr 1.4fr; align-items: center; } }
.fs-cw-signs { display: grid; gap: 10px; padding-inline-start: 22px; border-inline-start: 8px solid #8a6a44; }
.fs-cw-sign { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px 20px; background: #c9a679; color: #2b1d10; clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 0 100%); }
html[dir="rtl"] .fs-cw-sign { clip-path: polygon(18px 0, 100% 0, 100% 100%, 18px 100%, 0 50%); }
.fs-cw-sign img { max-height: 30px; width: auto; }
.fs-cw-sign small { font-size: .76rem; opacity: .8; }`;

export default class FishCrew extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-fish-crew", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ name: localizedString(row.name), role: localizedString(row.role), logo: String(row.logo || "").trim(), url: linkHref(row.url) }))
      .filter((row) => row.name || row.logo);
    const inner = (row: (typeof items)[number]) => html`${row.logo ? html`<img src=${row.logo} alt=${row.name} loading="lazy" />` : html`<b>${row.name}</b>`}${row.role ? html`<small>${row.role}</small>` : nothing}`;
    return html`<section id="partners" class=${`fs-root fs-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap fs-cw">
        <div class="fs-rev">
          ${localizedString(cfg.kicker) ? html`<p class="fs-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
          ${localizedString(cfg.title) ? html`<h2 class="fs-h2">${localizedString(cfg.title)}</h2>` : nothing}
          ${localizedString(cfg.text) ? html`<p class="fs-lead">${localizedString(cfg.text)}</p>` : nothing}
        </div>
        ${items.length ? html`<div class="fs-cw-signs fs-rev" style="--i:1">${items.map((row) => row.url
          ? html`<a class="fs-cw-sign" href=${row.url}>${inner(row)}</a>`
          : html`<div class="fs-cw-sign">${inner(row)}</div>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}

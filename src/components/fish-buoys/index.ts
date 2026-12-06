import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, linkHref } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.fs-by { display: flex; flex-wrap: wrap; justify-content: center; gap: 26px 20px; }
.fs-by-buoy { display: grid; justify-items: center; gap: 8px; width: 140px; color: var(--ink); text-align: center; }
.fs-by-buoy figure { position: relative; width: 100px; height: 100px; border-radius: 50%; overflow: hidden; background: repeating-linear-gradient(0deg, #ff7b39 0 25%, #fff 25% 50%); box-shadow: 0 6px 0 #0a7d8c; animation: fs-bob 3s ease-in-out infinite; animation-delay: calc(var(--i) * -.5s); }
@keyframes fs-bob { 50% { transform: translateY(-6px) rotate(-3deg); } }
@media (prefers-reduced-motion: reduce) { .fs-by-buoy figure { animation: none; } }
.fs-by-buoy img { width: 100%; height: 100%; object-fit: cover; }
.fs-by-buoy figure span { display: grid; place-items: center; height: 100%; font-size: 1.8rem; font-weight: 800; color: #0d2a33; }
.fs-by-buoy small { color: var(--muted); font-size: .78rem; }`;

export default class FishBuoys extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-fish-buoys", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ name: localizedString(row.name), note: localizedString(row.note), logo: String(row.logo || "").trim(), url: linkHref(row.url) }))
      .filter((row) => row.name || row.logo);
    const inner = (row: (typeof items)[number]) => html`<figure>${row.logo ? html`<img src=${row.logo} alt=${row.name} loading="lazy" />` : html`<span aria-hidden="true">${row.name.slice(0, 1)}</span>`}</figure>${row.name ? html`<b>${row.name}</b>` : nothing}${row.note ? html`<small>${row.note}</small>` : nothing}`;
    return html`<section id="brands" class=${`fs-root fs-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="fs-by">${items.map((row, at) => row.url
          ? html`<a class="fs-by-buoy fs-rev" style=${`--i:${at % 6}`} href=${row.url}>${inner(row)}</a>`
          : html`<div class="fs-by-buoy fs-rev" style=${`--i:${at % 6}`}>${inner(row)}</div>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}

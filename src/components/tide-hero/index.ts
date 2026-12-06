import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { rows, img, numOf, priceText } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.fs-th { position: relative; overflow: hidden; background: linear-gradient(180deg, #bfe6ea 0%, #6cc1cb 45%, #0a7d8c 100%); color: #06232b; }
.fs-th-in { position: relative; z-index: 1; display: grid; gap: 34px; align-items: center; }
@container (min-width: 940px) { .fs-th-in { grid-template-columns: 1fr 1fr; min-height: 620px; } }
.fs-th-copy { display: grid; gap: 16px; justify-items: start; }
.fs-th-title { font-family: 'Blaka Hollow', var(--display); font-weight: 400; font-size: clamp(3rem, 7.6vw, 6rem); line-height: 1.2; color: #06232b; }
.fs-th-title em { font-style: normal; font-family: var(--display); font-weight: 800; color: #ff7b39; }
.fs-th-text { max-width: 44ch; font-weight: 500; }
.fs-th-gear { display: flex; flex-wrap: wrap; gap: 8px; }
.fs-th-gear span { padding: 6px 14px; border-radius: 999px; background: rgba(255,255,255,.55); font-size: .86rem; font-weight: 700; }
.fs-th-buy { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.fs-th-buy strong { font-size: 1.8rem; font-weight: 800; }
.fs-th-pic { justify-self: center; width: min(100%, 460px); aspect-ratio: 1; border-radius: 50% 50% 46% 54% / 58% 52% 48% 42%; overflow: hidden; background: #0a7d8c; box-shadow: 0 0 0 10px rgba(255,255,255,.35); }
.fs-th-pic img, .fs-th-pic .fs-ph { width: 100%; height: 100%; object-fit: cover; }
.fs-th-waves { position: absolute; inset-inline: 0; bottom: 0; height: 70px; }
.fs-th-waves i { position: absolute; inset: 0; width: 200%; background: rgba(255,255,255,.25); -webkit-mask: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 20'%3E%3Cpath d='M0 10 Q15 0 30 10 T60 10 T90 10 T120 10 V20 H0Z' fill='%23000'/%3E%3C/svg%3E\") 0 0 / 240px 100% repeat-x; mask: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 20'%3E%3Cpath d='M0 10 Q15 0 30 10 T60 10 T90 10 T120 10 V20 H0Z' fill='%23000'/%3E%3C/svg%3E\") 0 0 / 240px 100% repeat-x; animation: fs-roll 9s linear infinite; }
.fs-th-waves i + i { top: 22px; background: var(--page); animation-duration: 14s; animation-direction: reverse; }
@keyframes fs-roll { to { transform: translateX(-240px); } }
@media (prefers-reduced-motion: reduce) { .fs-th-waves i { animation: none; } }`;

export default class TideHero extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-tide-hero", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const title = localizedString(cfg.title);
    const price = numOf(cfg.price);
    const gear = rows<Record<string, any>>(cfg, "gear").map((row) => localizedString(row.label)).filter(Boolean);
    return html`<section class=${`fs-root fs-sec fs-th ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap fs-th-in">
        <div class="fs-th-copy fs-rev">
          ${localizedString(cfg.kicker) ? html`<p class="fs-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
          <h1 class="fs-th-title">${title} ${localizedString(cfg.title_accent) ? html`<em>${localizedString(cfg.title_accent)}</em>` : nothing}</h1>
          ${localizedString(cfg.text) ? html`<p class="fs-th-text">${localizedString(cfg.text)}</p>` : nothing}
          ${gear.length ? html`<div class="fs-th-gear">${gear.map((item) => html`<span>${item}</span>`)}</div>` : nothing}
          <div class="fs-th-buy">${price ? html`<strong>${priceText(price)}</strong>` : nothing}${renderCta(cfg.button, String(cfg.url || ""))}</div>
        </div>
        <figure class="fs-th-pic fs-rev" style="--i:1">${img(cfg.image, title)}</figure>
      </div>
      <span class="fs-th-waves" aria-hidden="true"><i></i><i></i></span>
    </section>`;
  }
}

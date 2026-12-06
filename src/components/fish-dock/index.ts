import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy } from "../../utils/ui.js";
import { contactActions } from "../../utils/contact.js";
import { mount } from "../../utils/section.js";

const css = `.fs-dk { display: grid; gap: 22px; padding: clamp(28px, 5vw, 50px); border-radius: 30px; background: #0d2a33; color: #e4f4f6; border: 6px solid transparent; background-clip: padding-box; box-shadow: 0 0 0 6px #c9a679; }
@container (min-width: 820px) { .fs-dk { grid-template-columns: 1.1fr 1fr; align-items: center; } }
.fs-dk .fs-h2 { color: inherit; }
.fs-dk-hours { margin-top: 8px; color: #ff7b39; font-weight: 700; }
.fs-dk-acts { display: grid; gap: 8px; }
.fs-dk-acts a { display: grid; gap: 2px; padding: 14px 20px; border-radius: 18px; background: #0a7d8c; color: #fff; }
.fs-dk-acts a:hover { background: #ff7b39; }
.fs-dk-acts small { opacity: .8; font-size: .76rem; }
.fs-dk-acts b { overflow-wrap: anywhere; }`;

export default class FishDock extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-fish-dock", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const actions = contactActions(cfg);
    return html`<section id="contact" class=${`fs-root fs-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)} aria-label=${localizedString(cfg.title) || t({ ar: "تواصل", en: "Contact" })}>
      <div class="fs-wrap">
        <div class="fs-dk fs-rev">
          <div>
            ${localizedString(cfg.kicker) ? html`<p class="fs-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
            ${localizedString(cfg.title) ? html`<h2 class="fs-h2">${localizedString(cfg.title)}</h2>` : nothing}
            ${localizedString(cfg.text) ? html`<p>${localizedString(cfg.text)}</p>` : nothing}
            ${localizedString(cfg.hours) ? html`<p class="fs-dk-hours">${localizedString(cfg.hours)}</p>` : nothing}
          </div>
          ${actions.length ? html`<div class="fs-dk-acts">${actions.map((item) => html`<a href=${item.href} target=${item.kind === "wa" ? "_blank" : "_self"} rel="noopener"><small>${item.kicker}</small><b>${item.value}</b></a>`)}</div>` : emptyCopy()}
        </div>
      </div>
    </section>`;
  }
}

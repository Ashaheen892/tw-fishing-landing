import { html, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.fs-fq { max-width: 860px; margin-inline: auto; display: grid; gap: 10px; }
.fs-fq details { border-radius: 20px; background: var(--card); }
.fs-fq summary { list-style: none; display: flex; align-items: center; gap: 14px; padding: 16px 20px; cursor: pointer; font-weight: 700; }
.fs-fq summary::-webkit-details-marker { display: none; }
.fs-fq summary::before { content: ""; flex: none; width: 14px; height: 24px; border-radius: 50%; background: linear-gradient(180deg, #ff7b39 50%, #fff 50%); box-shadow: 0 0 0 2px var(--ink); transition: transform .3s; }
.fs-fq details[open] summary::before { transform: translateY(4px) rotate(20deg); }
.fs-fq p { padding: 0 20px 18px; padding-inline-start: 48px; color: var(--ink-soft); }`;

export default class FishFaq extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-fish-faq", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ q: localizedString(row.q), a: localizedString(row.a) }))
      .filter((row) => row.q);
    return html`<section id="faq" class=${`fs-root fs-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="fs-fq">${items.map((row, at) => html`<details class="fs-rev" style=${`--i:${at % 4}`} ?open=${at === 0}>
          <summary>${row.q}</summary>
          <p>${row.a}</p>
        </details>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}

import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, numOf, localDigits } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.fs-ls { display: grid; gap: 22px; align-items: center; padding: clamp(22px, 4vw, 40px); border-radius: 30px; background: #0d2a33; color: #e4f4f6; }
@container (min-width: 860px) { .fs-ls { grid-template-columns: 1fr 1fr; } }
.fs-ls label { display: grid; gap: 10px; font-weight: 700; }
.fs-ls input { accent-color: #ff7b39; }
.fs-ls-reel { position: relative; display: grid; place-items: center; width: 220px; aspect-ratio: 1; margin-inline: auto; border-radius: 50%; background: repeating-radial-gradient(circle, #6cc1cb 0 2px, #0a7d8c 2px 5px); box-shadow: 0 0 0 12px #163f4a; }
.fs-ls-reel div { display: grid; place-items: center; gap: 2px; width: 120px; aspect-ratio: 1; border-radius: 50%; background: #0d2a33; text-align: center; }
.fs-ls-reel b { font-size: 2.2rem; font-weight: 800; color: #ff7b39; line-height: 1; }
.fs-ls-reel small { font-size: .78rem; opacity: .8; }
.fs-ls-tip { margin-top: 12px; opacity: .85; }`;

export default class LineStrength extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private kg = 3;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-line-strength", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const margin = numOf(cfg.margin, 1.5);
    const lb = Math.max(4, Math.round(this.kg * 2.2 * margin));
    const items = rows<Record<string, any>>(cfg, "items").map((row) => ({ upto: numOf(row.upto, 5), tip: localizedString(row.tip) })).filter((row) => row.tip).sort((a, b) => a.upto - b.upto);
    const tip = items.find((row) => this.kg <= row.upto) || items[items.length - 1];
    return html`<section id="line" class=${`fs-root fs-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap">
        ${heading(cfg)}
        <div class="fs-ls fs-rev" aria-live="polite">
          <div>
            <label>${t({ ar: `وزن السمكة المتوقع: ${localDigits(this.kg)} كغ`, en: `Expected fish weight: ${this.kg} kg` })}<input type="range" min="1" max="40" .value=${String(this.kg)} @input=${(e: Event) => { this.kg = Number((e.target as HTMLInputElement).value); }} /></label>
            ${tip ? html`<p class="fs-ls-tip">${tip.tip}</p>` : nothing}
            <div style="margin-top:14px">${renderCta(cfg.button, String(cfg.url || ""), "light")}</div>
          </div>
          <div class="fs-ls-reel"><div><small>${t({ ar: "خيط بقوة", en: "Line rated" })}</small><b>${localDigits(lb)}</b><small>${t({ ar: "رطل", en: "lb" })}</small></div></div>
        </div>
      </div>
    </section>`;
  }
}

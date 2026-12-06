import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, linesOf, localDigits, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.fs-ks-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
.fs-ks-tabs button { padding: 10px 18px; border: 0; border-radius: 999px; background: var(--soft); color: var(--ink); font: inherit; font-weight: 700; cursor: pointer; }
.fs-ks-tabs button.is-on { background: var(--accent); color: #fff; }
.fs-ks { display: grid; gap: 12px; }
@container (min-width: 820px) { .fs-ks { grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); } }
.fs-ks li { position: relative; display: grid; gap: 8px; padding: 46px 18px 18px; border-radius: 22px; background: var(--card); }
.fs-ks li::before { content: attr(data-n); position: absolute; top: 12px; inset-inline-start: 18px; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--accent-2); color: #fff; font-weight: 800; font-size: .84rem; }
.fs-ks li:not(:last-child)::after { content: ""; position: absolute; top: 25px; inset-inline-start: 50px; inset-inline-end: -10px; border-top: 2px dashed var(--line); }
.fs-ks-use { margin-top: 14px; color: var(--ink-soft); }`;

export default class KnotSteps extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private at = 0;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-knot-steps", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items").map((row) => ({ name: localizedString(row.name), steps: linesOf(localizedString(row.steps)), use: localizedString(row.use) })).filter((row) => row.name);
    const at = Math.min(this.at, Math.max(0, items.length - 1));
    const item = items[at];
    return html`<section id="knots" class=${`fs-root fs-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap">
        ${heading(cfg)}
        ${item ? html`<div class="fs-ks-tabs fs-rev" role="tablist">${items.map((row, i) => html`<button type="button" role="tab" aria-selected=${i === at ? "true" : "false"} class=${i === at ? "is-on" : ""} @click=${() => { this.at = i; }}>${row.name}</button>`)}</div>
        <ol class="fs-ks fs-rev" style="--i:1" aria-live="polite">${item.steps.map((step, i) => html`<li data-n=${localDigits(i + 1)}>${step}</li>`)}</ol>
        ${item.use ? html`<p class="fs-ks-use">${item.use}</p>` : nothing}` : emptyCopy()}
      </div>
    </section>`;
  }
}

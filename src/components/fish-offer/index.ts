import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, flag, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { img, numOf, localDigits } from "../../utils/ui.js";
import { partsOf, parseEnd } from "../../utils/clock.js";
import { mount } from "../../utils/section.js";

const css = `.fs-of-pop { position: fixed; inset: 0; z-index: 130; display: grid; place-items: center; padding: 20px; background: rgba(10,10,14,.6); animation: fs-ofin .35s ease; }
@keyframes fs-ofin { from { opacity: 0; } }
.fs-of-popin { position: relative; width: min(94vw, 760px); max-height: 92vh; overflow: auto; }
.fs-of-x { position: absolute; z-index: 6; top: 10px; inset-inline-end: 10px; width: 38px; height: 38px; border: 0; border-radius: 50%; background: #fff; color: #222; font-size: 1rem; cursor: pointer; box-shadow: 0 6px 14px -8px rgba(0,0,0,.5); }
.fs-of-code { display: flex; flex-wrap: wrap; align-items: stretch; gap: 0; width: fit-content; max-width: 100%; }
.fs-of-code code { padding: 10px 18px; font: 800 1.15rem/1.4 ui-monospace, monospace; letter-spacing: .14em; }
.fs-of-code button { padding: 10px 16px; border: 0; font: inherit; font-weight: 700; cursor: pointer; }
.fs-of-time b { font-variant-numeric: tabular-nums; }
.fs-of-note { display: block; opacity: .75; font-size: .76rem; }
.fs-of-pic img, .fs-of-pic .fs-ph { width: 100%; height: 100%; object-fit: cover; }

.fs-of-card { position: relative; display: grid; gap: 22px; align-items: center; max-width: 880px; margin-inline: auto; padding: clamp(34px, 5vw, 50px) clamp(24px, 4vw, 46px); border-radius: 30px; background: #f6ecd8; color: #0d2a33; }
@container (min-width: 760px) { .fs-of-card { grid-template-columns: auto 1fr 190px; } }
.fs-of-rope { position: absolute; inset: 8px; border-radius: 24px; border: 6px solid transparent; background: repeating-linear-gradient(45deg, #c9a679 0 6px, #8a6a44 6px 10px) border-box; -webkit-mask: linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; }
.fs-of-big { font-size: clamp(3.6rem, 9vw, 5.4rem); font-weight: 800; line-height: 1; color: #ff7b39; }
.fs-of-body { display: grid; gap: 10px; justify-items: start; }
.fs-of-kick { font-weight: 700; color: #0a7d8c; }
.fs-of-title { font-weight: 800; font-size: clamp(1.8rem, 4vw, 2.5rem); line-height: 1.3; }
.fs-of-code { border-radius: 999px; overflow: hidden; border: 2px solid #0d2a33; }
.fs-of-code code { color: #0d2a33; }
.fs-of-code button { background: #0a7d8c; color: #fff; }
.fs-of-pic { aspect-ratio: 1; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 8px #0a7d8c, 0 0 0 12px #c9a679; }`;

export default class FishOffer extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private copied = false;
  @state() private pop = false;
  @state() private tick = 0;
  private timers: number[] = [];
  protected firstUpdated() {
    const cfg = getConfig(this.config);
    const key = "fs-offer-seen";
    if (parseEnd(cfg.ends)) this.timers.push(window.setInterval(() => { if (!this.isConnected) return this.clear(); this.tick++; }, 1000));
    let editing = document.documentElement.dataset.lpEditing === "1";
    try { if (window.self !== window.top) editing = true; } catch { editing = true; }
    let seen = false;
    try { seen = sessionStorage.getItem(key) === "1"; } catch { seen = false; }
    if (flag(cfg.popup) && !editing && !seen) {
      this.timers.push(window.setTimeout(() => {
        if (!this.isConnected) return;
        this.pop = true;
        try { sessionStorage.setItem(key, "1"); } catch { /* storage blocked */ }
      }, Math.max(1, numOf(cfg.delay, 8)) * 1000));
    }
  }
  private clear() {
    this.timers.forEach((id) => { window.clearInterval(id); window.clearTimeout(id); });
    this.timers = [];
  }
  private async copy(code: string) {
    try { await navigator.clipboard.writeText(code); } catch {
      const area = document.createElement("textarea");
      area.value = code; document.body.appendChild(area); area.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      area.remove();
    }
    this.copied = true;
    window.setTimeout(() => { this.copied = false; }, 1800);
  }

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-fish-offer", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    void this.tick;
    const code = String(cfg.code || "").trim();
    const end = parseEnd(cfg.ends);
    const p = end ? partsOf(end) : null;
    const card = (inPop: boolean) => html`<div class=${`fs-of-card ${inPop ? "is-pop" : "fs-rev"}`}>
      <span class="fs-of-rope" aria-hidden="true"></span>
      ${localizedString(cfg.percent) ? html`<p class="fs-of-big">${localizedString(cfg.percent)}</p>` : nothing}
      <div class="fs-of-body">
        ${localizedString(cfg.kicker) ? html`<p class="fs-of-kick">${localizedString(cfg.kicker)}</p>` : nothing}
        ${localizedString(cfg.title) ? html`<h2 class="fs-of-title">${localizedString(cfg.title)}</h2>` : nothing}
        ${localizedString(cfg.text) ? html`<p class="fs-of-text">${localizedString(cfg.text)}</p>` : nothing}
        ${code ? html`<div class="fs-of-code"><code>${code}</code><button type="button" @click=${() => this.copy(code)}>${this.copied ? t({ ar: "تم النسخ ✓", en: "Copied ✓" }) : t({ ar: "انسخ الكود", en: "Copy code" })}</button></div>` : nothing}
        ${p && !p.over ? html`<p class="fs-of-time" role="timer">${t({ ar: "ينتهي خلال", en: "Ends in" })} <b>${localDigits(p.d)}</b>${t({ ar: "ي", en: "d" })} <b>${localDigits(String(p.h).padStart(2, "0"))}</b>:<b>${localDigits(String(p.m).padStart(2, "0"))}</b>:<b>${localDigits(String(p.s).padStart(2, "0"))}</b></p>` : nothing}
        ${renderCta(cfg.button, String(cfg.url || ""))}
        ${localizedString(cfg.note) ? html`<small class="fs-of-note">${localizedString(cfg.note)}</small>` : nothing}
      </div>
      ${cfg.image ? html`<figure class="fs-of-pic">${img(cfg.image, localizedString(cfg.title))}</figure>` : nothing}
    </div>`;
    return html`<section id="offer" class=${`fs-root fs-sec fs-of ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap">${card(false)}</div>
      ${this.pop ? html`<div class="fs-of-pop" role="dialog" aria-modal="true" aria-label=${localizedString(cfg.title)} @click=${(e: Event) => { if (e.target === e.currentTarget) this.pop = false; }}>
        <div class="fs-of-popin"><button type="button" class="fs-of-x" aria-label=${t({ ar: "إغلاق", en: "Close" })} @click=${() => { this.pop = false; }}>✕</button>${card(true)}</div>
      </div>` : nothing}
    </section>`;
  }
}

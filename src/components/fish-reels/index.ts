import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, emptyCopy } from "../../utils/ui.js";
import { watchReels } from "../../utils/reels.js";
import { clipUrl, isFileClip, frameSrc } from "../../utils/video.js";
import { mount } from "../../utils/section.js";

const css = `.fs-rl-media { position: relative; overflow: hidden; background: #111; }
.fs-rl-media > video, .fs-rl-media > img, .fs-rl-media > iframe, .fs-rl-media > .fs-ph { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border: 0; }
.fs-rl-tap { position: absolute; z-index: 2; inset: 0; border: 0; background: transparent; cursor: pointer; }
.fs-rl-snd { position: absolute; z-index: 3; top: 10px; inset-inline-end: 10px; padding: 3px 10px; border-radius: 999px; background: rgba(0,0,0,.55); color: #fff; font-size: .7rem; pointer-events: none; }

.fs-rl-ph2 { position: relative; display: flex; flex-wrap: wrap; justify-content: center; gap: 26px; padding-bottom: 50px; }
.fs-rl-ph2::after { content: ""; position: absolute; inset: auto 0 0; height: 40px; background: radial-gradient(28px 18px at 50% 0, transparent 97%, color-mix(in srgb, var(--accent) 25%, transparent)) 0 0 / 56px 40px repeat-x; }
.fs-rl-ph2 article { display: grid; justify-items: center; gap: 10px; text-align: center; }
.fs-rl-ph2 article:nth-child(even) { margin-top: 50px; }
.fs-rl-ph2 .fs-rl-media { width: clamp(180px, 20vw, 230px); aspect-ratio: 1; border-radius: 50%; box-shadow: 0 0 0 12px #9aa7ad, 0 0 0 14px #5b6870, inset 0 0 30px rgba(0,0,0,.4); }
.fs-rl-ph2 .fs-rl-snd { top: auto; bottom: 18%; inset-inline-end: auto; left: 50%; transform: translateX(-50%); }
.fs-rl-ph2 small { color: var(--muted); font-size: .8rem; }`;

export default class FishReels extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private active = -1;
  @state() private opened: number[] = [];
  @state() private at = 0;
  private stopReels = () => {};
  protected updated() {
    this.stopReels();
    this.stopReels = watchReels(this);
  }
  private tap(index: number, video: string) {
    this.at = index;
    if (!video) return;
    if (!isFileClip(video)) {
      if (!this.opened.includes(index)) this.opened = [...this.opened, index];
      return;
    }
    this.active = this.active === index ? -1 : index;
    this.querySelectorAll<HTMLVideoElement>("video[data-reel]").forEach((el) => {
      const mine = Number(el.dataset.reel) === this.active;
      el.muted = !mine;
      if (mine) void el.play().catch(() => undefined);
    });
  }
  private media(clip: { video: string; poster: string; name: string }, index: number) {
    const file = clip.video && isFileClip(clip.video);
    const frame = clip.video && !file && this.opened.includes(index);
    return html`${file
      ? html`<video data-reel=${index} src=${clip.video} poster=${clip.poster || nothing} muted loop playsinline preload="metadata" aria-label=${clip.name}></video>`
      : frame
        ? html`<iframe src=${frameSrc(clip.video)} title=${clip.name} allow="autoplay; encrypted-media; picture-in-picture"></iframe>`
        : clip.poster ? html`<img src=${clip.poster} alt=${clip.name} loading="lazy" />` : html`<span class="fs-ph"></span>`}
      ${frame ? nothing : html`<button type="button" class="fs-rl-tap" aria-label=${file ? (this.active === index ? t({ ar: "كتم الصوت", en: "Mute" }) : t({ ar: "تشغيل بالصوت", en: "Play with sound" })) : t({ ar: "تشغيل الفيديو", en: "Play video" })} @click=${() => this.tap(index, clip.video)}></button>`}
      ${clip.video && !frame ? html`<span class="fs-rl-snd" aria-hidden="true">${file && this.active === index ? t({ ar: "بالصوت", en: "Sound on" }) : t({ ar: "▶ اضغط للصوت", en: "▶ Tap for sound" })}</span>` : nothing}`;
  }

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "fs-fish-reels", css);
  }

  disconnectedCallback() {
    this.stop();
    this.stopReels();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const clips = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ video: clipUrl(row.video), poster: String(row.poster || "").trim(), name: localizedString(row.name), detail: localizedString(row.detail), button: localizedString(row.button), url: String(row.url || "").trim() }))
      .filter((row) => row.video || row.poster);
    const at = Math.min(this.at, Math.max(0, clips.length - 1));
    void at;
    return html`<section id="reels" class=${`fs-root fs-sec  ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="fs-wrap">
        ${heading(cfg)}
        ${clips.length ? html`<div class="fs-rl-ph2">${clips.map((clip, i) => html`<article class="fs-rev" style=${`--i:${i}`}>
          <div class="fs-rl-media">${this.media(clip, i)}</div>
          <b>${clip.name}</b>${clip.detail ? html`<small>${clip.detail}</small>` : nothing}
          ${clip.button ? renderCta(clip.button, clip.url, "ghost") : nothing}
        </article>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}

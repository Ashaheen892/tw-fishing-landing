import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { flag, getCollectionItems, getConfig, linkHref, localizedString, t, unwrapValue, watchLocale } from "../../utils/config.js";
import { announceBar, announceCss, announceTone } from "../../utils/announce.js";
import { clearDocks, syncDocks, type DockNodes } from "../../utils/dock.js";
import { currentTone, schemeOf } from "../../utils/landing.js";
import { baseCss, injectFonts, injectStyles, sectionStyle } from "../../utils/styles.js";

const css = `.fs-foot { position: relative; overflow: hidden; background: var(--fs-section-bg, linear-gradient(180deg, #0a7d8c 0%, #0d4a58 40%, #061a20 100%)); color: #d9eff2; padding-block: 80px 22px; font-size: .92rem; }
.fs-foot::before { content: ""; position: absolute; top: -1px; inset-inline: 0; height: 22px; background: var(--page); -webkit-mask: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 20'%3E%3Cpath d='M0 10 Q15 0 30 10 T60 10 T90 10 T120 10 V20 H0Z' fill='%23000'/%3E%3C/svg%3E\") 0 0 / 160px 100% repeat-x; mask: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 20'%3E%3Cpath d='M0 10 Q15 0 30 10 T60 10 T90 10 T120 10 V20 H0Z' fill='%23000'/%3E%3C/svg%3E\") 0 0 / 160px 100% repeat-x; transform: scaleY(-1); }
.fs-foot a { color: inherit; }
.fs-bubbles i { position: absolute; bottom: -20px; width: var(--s, 12px); height: var(--s, 12px); border-radius: 50%; border: 1.5px solid rgba(255,255,255,.4); animation: fs-rise 9s linear infinite; }
.fs-bubbles i:nth-child(1) { left: 8%; --s: 10px; }
.fs-bubbles i:nth-child(2) { left: 22%; --s: 18px; animation-delay: -3s; }
.fs-bubbles i:nth-child(3) { left: 41%; --s: 8px; animation-delay: -6s; }
.fs-bubbles i:nth-child(4) { left: 63%; --s: 14px; animation-delay: -1.5s; }
.fs-bubbles i:nth-child(5) { left: 80%; --s: 22px; animation-delay: -4.5s; }
.fs-bubbles i:nth-child(6) { left: 92%; --s: 9px; animation-delay: -7.5s; }
@keyframes fs-rise { to { transform: translateY(-560px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .fs-bubbles i { animation: none; } }
.fs-foot-in { position: relative; display: grid; gap: 30px; }
@container (min-width: 900px) { .fs-foot-in { grid-template-columns: 1.4fr repeat(3, 1fr); } }
.fs-foot-brand { display: grid; gap: 8px; align-content: start; }
.fs-flogo { font-size: 2rem; font-weight: 800; line-height: 1.2; color: #fff; }
.fs-flogo img { height: 44px; width: auto; }
.fs-foot-brand small { color: #ffb07c; }
.fs-foot-brand p { opacity: .8; }
.fs-foot-col { display: grid; gap: 8px; align-content: start; }
.fs-foot-col h5 { margin: 0 0 4px; color: #ffb07c; font-size: .95rem; }
.fs-foot-col > a:hover { color: #fff; text-decoration: underline wavy; }
.fs-social { display: flex; flex-wrap: wrap; gap: 6px; }
.fs-social a { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; background: rgba(255,255,255,.1); border: 1.5px solid rgba(255,255,255,.3); }
.fs-social a:hover { background: #ff7b39; }
.fs-social svg { width: 17px; height: 17px; display: block; }
.fs-pay { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.fs-pay img { width: 32px; height: 32px; border-radius: 8px; background: #fff; padding: 3px; }
.fs-pay span { padding: 3px 8px; border-radius: 8px; background: rgba(255,255,255,.12); font-size: .72rem; }
.fs-foot-copy { position: relative; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 24px; margin-top: 34px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,.12); font-size: .78rem; opacity: .8; }
.fs-totop, .fs-top { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 40px; padding: 6px 18px; border: 0; border-radius: 999px; background: #ff7b39; color: #fff; font-weight: 700; cursor: pointer; font-family: var(--sans); }
.fs-top { display: none; }
.fs-dock { position: fixed; z-index: 80; display: inline-flex; align-items: center; justify-content: center; gap: .4rem; min-width: 3.4rem; min-height: 3.4rem; padding: .35rem 1rem; border: 3px solid #fff; border-radius: 999px; background: #0a7d8c; color: #fff; font-family: var(--font-main, inherit); font-size: .82rem; font-weight: 800; cursor: pointer; text-decoration: none; box-shadow: 0 16px 30px -12px rgb(6 26 32 / 60%); }
.fs-dock--top { background: #ff7b39; }
.fs-dock[hidden] { display: none; }
.fs-dock svg { width: 1.3rem; height: 1.3rem; display: block; }
.fs-dock--wa { width: 3.4rem; padding: 0; }`;

function socialIcon(name: string) {
  if (name === "instagram") return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"></rect><circle cx="12" cy="12" r="3.2"></circle><circle cx="17.2" cy="6.8" r=".8" fill="currentColor" stroke="none"></circle></svg>`;
  if (name === "snapchat") return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 4c2.4 0 4 1.8 4 4.2 0 1.2-.2 2 .4 2.6.3.3.8.4 1.1.6.4.3.3 1-.2 1.2-.8.3-1.3.2-1.7.6-.3.3-.4.8-.2 1.4.2.5-.2.9-.8.9-.7 0-1.1.4-1.6.7-.4.2-.7.2-1 .2s-.6 0-1-.2c-.5-.3-.9-.7-1.6-.7-.6 0-1-.4-.8-.9.2-.6.1-1.1-.2-1.4-.4-.4-.9-.3-1.7-.6-.5-.2-.6-.9-.2-1.2.3-.2.8-.3 1.1-.6.6-.6.4-1.4.4-2.6C8 5.8 9.6 4 12 4Z"></path></svg>`;
  if (name === "tiktok") return html`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 6c.6 2.2 2 3.6 4 4v2.2c-1.4 0-2.7-.4-4-1.2v5.2a5.2 5.2 0 1 1-5.2-5.2c.3 0 .6 0 .8.1v2.3a2.9 2.9 0 1 0 2 2.8V6H14Z"></path></svg>`;
  if (name === "whatsapp") return html`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 4.2A7.8 7.8 0 0 0 5.3 16l-.7 3.2 3.3-.7A7.8 7.8 0 1 0 12 4.2Zm3.7 10.3c-.2.5-1 .9-1.4 1-.4.1-.8.1-1.3-.1-.3-.1-.7-.2-1.2-.5-2.1-1.1-3.4-3.2-3.5-3.4-.1-.2-.9-1.2-.9-2.3s.6-1.6.8-1.8c.2-.2.4-.3.6-.3h.4c.2 0 .3 0 .5.4.2.5.6 1.6.7 1.7.1.2 0 .3-.1.5l-.3.4c-.1.1-.2.2 0 .4.2.3.7 1 1.5 1.6.6.5 1.1.6 1.3.5l.4-.3c.2-.1.3-.1.5 0 .2.2 1 .8 1.1 1 .1.1.1.3 0 .5Z"></path></svg>`;
  if (name === "youtube") return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="7" width="17" height="11" rx="2.5"></rect><path d="m11 10 4 2.2-4 2.2V10Z" fill="currentColor" stroke="none"></path></svg>`;
  if (name === "x") return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>`;
  return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="7"></circle></svg>`;
}

export default class DeepFooter extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  @state() private storeName = "";
  @state() private dark = false;
  @state() private raised = false;
  @state() private atFooter = false;
  private stop = () => {};
  private docks: DockNodes = { wa: null, top: null };
  private seen?: IntersectionObserver;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.classList.add("fs-host");
    injectFonts();
    injectStyles("fs-base", baseCss);
    injectStyles("fs-announce", announceCss("fs", "hook"));
    injectStyles("fs-deep-footer", css);
    const stopLocale = watchLocale(this);
    const onTone = () => { this.dark = currentTone() === "dark"; };
    window.addEventListener("fs-tone", onTone);
    this.dark = currentTone() === "dark";
    this.stop = () => {
      stopLocale();
      window.removeEventListener("fs-tone", onTone);
    };
    document.addEventListener("scroll", this.onScroll, { capture: true, passive: true });
    const api = (window as any).Salla;
    const read = () => {
      this.storeName = api?.config?.get("store.name") || "";
    };
    read();
    api?.onReady?.().then(read);
    this.onScroll();
  }

  disconnectedCallback() {
    this.stop();
    document.removeEventListener("scroll", this.onScroll, { capture: true });
    this.seen?.disconnect();
    clearDocks(this.docks);
    super.disconnectedCallback();
  }

  protected updated() {
    this.docks = syncDocks(getConfig(this.config), "fs", this.docks, this.toTop, { hideTop: this.atFooter, topText: true });
    const button = this.querySelector(".fs-totop");
    this.seen?.disconnect();
    if (!button) {
      this.atFooter = false;
      return;
    }
    this.seen = new IntersectionObserver(([entry]) => {
      this.atFooter = entry.isIntersecting;
    }, { threshold: 0.5 });
    this.seen.observe(button);
  }

  private shown(value: unknown): boolean {
    if (value == null || value === "") return true;
    return flag(value);
  }

  private onScroll = (event?: Event) => {
    const target = event?.target;
    const nested = target instanceof Element ? target.scrollTop : 0;
    const top = Math.max(window.scrollY || 0, document.documentElement.scrollTop || 0, nested);
    const next = top > 360;
    if (next !== this.raised) this.raised = next;
  };

  private toTop = (event: Event) => {
    event.preventDefault();
    const docs = [document];
    try {
      if (window.parent && window.parent !== window) docs.push(window.parent.document);
    } catch { /* the parent page is a different site */ }
    const nodes = new Set<Element>();
    docs.forEach((doc) => {
      nodes.add(doc.documentElement);
      if (doc.body) nodes.add(doc.body);
      if (doc.scrollingElement) nodes.add(doc.scrollingElement);
      doc.querySelectorAll("*").forEach((el) => {
        if (el.scrollTop > 0) nodes.add(el);
      });
    });
    let node: Element | null = this;
    while (node) {
      nodes.add(node);
      node = node.parentElement;
    }
    nodes.forEach((el) => {
      try { el.scrollTo({ top: 0, behavior: "smooth" }); } catch { el.scrollTop = 0; }
    });
  };

  render() {
    const cfg = getConfig(this.config);
    const brand = localizedString(cfg.brand) || this.storeName || t({ ar: "المتجر", en: "Store" });
    const showTop = this.shown(cfg.show_top);
    const topLabel = localizedString(cfg.top_label) || t({ ar: "العودة للأعلى", en: "Back to top" });
    const mark = localizedString(cfg.mark);
    const columns = [1, 2].map((index) => ({
      title: localizedString(cfg[`col${index}_title`]),
      links: getCollectionItems<Record<string, any>>(cfg[`col${index}`], `col${index}`)
        .map((item) => ({ label: localizedString(item.label), url: linkHref(item.url) || "#" }))
        .filter((item) => item.label),
    })).filter((column) => column.title || column.links.length);
    const socialTitle = localizedString(cfg.col3_title);
    const socials = getCollectionItems<Record<string, any>>(cfg.social, "social")
      .map((item) => ({
        network: String(unwrapValue(item.network) || "instagram"),
        url: linkHref(item.url) || "#",
        label: ({
          instagram: t({ ar: "إنستغرام", en: "Instagram" }),
          snapchat: t({ ar: "سناب شات", en: "Snapchat" }),
          tiktok: t({ ar: "تيك توك", en: "TikTok" }),
          whatsapp: t({ ar: "واتساب", en: "WhatsApp" }),
          x: t({ ar: "إكس", en: "X" }),
          youtube: t({ ar: "يوتيوب", en: "YouTube" }),
        } as Record<string, string>)[String(unwrapValue(item.network) || "instagram")] || t({ ar: "تواصل", en: "Social" }),
      }))
      .filter((item) => item.url);
    const pays = getCollectionItems<Record<string, any>>(cfg.payments, "payments")
      .map((item) => ({ image: String(item.image || ""), label: localizedString(item.label) }))
      .filter((item) => item.image || item.label);
    const logo = (this.dark && cfg.logo_dark) || cfg.logo;

    return html`${announceBar(cfg, "fs", `fs-root ${schemeOf(cfg)}`, announceTone(cfg))}
    <footer class=${`fs-root fs-foot ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <span class="fs-bubbles" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
      <div class="fs-wrap fs-foot-in">
        <div class="fs-foot-brand">
          <a href="#" class="fs-flogo">${logo ? html`<img src=${logo} alt=${brand} />` : html`${brand}`}</a>
          ${mark ? html`<small>${mark}</small>` : nothing}
          ${localizedString(cfg.about) ? html`<p>${localizedString(cfg.about)}</p>` : nothing}
        </div>
        ${columns.map((column) => html`<div class="fs-foot-col">
          ${column.title ? html`<h5>${column.title}</h5>` : nothing}
          ${column.links.map((link) => html`<a href=${link.url}>${link.label}</a>`)}
        </div>`)}
        <div class="fs-foot-col">
          ${socialTitle ? html`<h5>${socialTitle}</h5>` : nothing}
          <div class="fs-social">${socials.map((item) => html`<a href=${item.url} aria-label=${item.label} target="_blank" rel="noopener noreferrer">${socialIcon(item.network)}</a>`)}</div>
          ${pays.length ? html`<div class="fs-pay">${pays.map((pay) => pay.image ? html`<img src=${pay.image} alt=${pay.label} width="32" height="32" title=${pay.label} />` : html`<span>${pay.label}</span>`)}</div>` : nothing}
        </div>
      </div>
      <div class="fs-wrap fs-foot-copy"><span>${localizedString(cfg.copyright)}</span><span>${localizedString(cfg.legal)}</span>${showTop ? html`<button type="button" class="fs-totop" @click=${this.toTop}>${topLabel} <span aria-hidden="true">↑</span></button>` : nothing}</div>
    </footer>`;
  }
}

/** Editor hints ("add items in the settings") show in the Salla editor and local preview, never on the live page. */
function markEditing(): void {
  const root = document.documentElement;
  const read = () => {
    let on = true;
    try {
      const salla = (window as any).Salla;
      on = window.self !== window.top || salla?.config?.get?.("page.is_landing_page") !== true;
    } catch {
      on = true;
    }
    root.dataset.lpEditing = on ? "1" : "0";
  };
  if (root.dataset.lpEditing) return;
  read();
  try { (window as any).Salla?.onReady?.(read); } catch { /* Salla is not on the page */ }
}

export function injectStyles(id: string, css: string): void {
  markEditing();
  let style = document.getElementById(id) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement("style");
    style.id = id;
    document.head.appendChild(style);
  }
  if (style.textContent !== css) style.textContent = css;
}

const KIT_FONT = "https://fonts.googleapis.com/css2?family=Blaka+Hollow&family=Changa:wght@400;500;600;700;800&display=swap";

/** When on, sections use the collection typeface. When off, they inherit the Salla store font. */
export function setKitFont(on: boolean): void {
  document.documentElement.classList.toggle("fs-kit-font", on);
  const current = document.getElementById("fs-fonts");
  if (!on) {
    current?.remove();
    return;
  }
  if (current) return;
  const link = document.createElement("link");
  link.id = "fs-fonts";
  link.rel = "stylesheet";
  link.href = KIT_FONT;
  document.head.appendChild(link);
}

export function injectFonts(): void {
  if (!document.documentElement.classList.contains("fs-kit-font")) return;
  setKitFont(true);
}

export function sectionStyle(cfg: Record<string, any>): string {
  return cfg.bg_color ? `--fs-section-bg:${cfg.bg_color}` : "";
}

export function watchReveal(host: HTMLElement): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) {
    host.querySelectorAll(".fs-rev").forEach((el) => el.classList.add("in"));
    return () => {};
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  const scan = () => host.querySelectorAll(".fs-rev:not(.in)").forEach((el) => io.observe(el));
  const mo = new MutationObserver(scan);
  mo.observe(host, { childList: true, subtree: true });
  scan();
  return () => {
    io.disconnect();
    mo.disconnect();
  };
}

const LIGHT = `--ink:#0d2a33; --ink-soft:#2d4b54; --muted:#6b8790; --line:#cfe1e4; --page:#eef5f6; --card:#ffffff; --soft:#dcebee; --soft-2:#c4dde1; --accent:#0a7d8c; --accent-2:#ff7b39;`;
const DARK = `--ink:#e4f4f6; --ink-soft:#bfd8dc; --muted:#86a6ad; --line:rgba(228,244,246,.13); --page:#06181d; --card:#0d252c; --soft:#123039; --soft-2:#1a3d47; --accent:#2fb3c3; --accent-2:#ff8f55;`;

export const baseCss = `
html[data-lp-editing="0"] .fs-empty, html[data-lp-editing="0"] .fs-hint { display: none !important; }
.fs-host { display: block; width: 100%; min-width: 0; container-type: inline-size; }
body:has(.fs-host) { background: #eef5f6; }
html.fs-mode-light { ${LIGHT} }
html.fs-mode-dark { ${DARK} }
html.fs-mode-dark body:has(.fs-host) { background: #06181d; }
.component-card:has(> .fs-host:not(:empty)) { min-height: 0; }
.fs-root {
  ${LIGHT}
  --max:1200px; --pad:clamp(18px,4vw,44px);
  --display:inherit; --sans:inherit;
  display: block; box-sizing: border-box; color: var(--ink); background: var(--fs-section-bg, var(--page)); font-family: var(--font-main, inherit); line-height: 1.75;
  -webkit-font-smoothing: antialiased;
}
html.fs-kit-font .fs-root { --display:'Changa', sans-serif; --sans:'Changa', system-ui, sans-serif; font-family: var(--sans); }
.fs-root.fs-light { ${LIGHT} }
.fs-root.fs-dark, html.fs-mode-dark .fs-root.fs-auto { ${DARK} }
@media (prefers-color-scheme: dark) {
  html:not(.fs-mode-light) body:has(.fs-host) { background: #06181d; }
  html:not(.fs-mode-light) .fs-root.fs-auto { ${DARK} }
}
.fs-root *, .fs-root *::before, .fs-root *::after { box-sizing: border-box; }
.fs-root img { max-width: 100%; display: block; }
.fs-root :where(a) { color: inherit; text-decoration: none; }
.fs-root :where(h1, h2, h3, h4, p, ul, ol, figure, blockquote) { margin: 0; }
.fs-root :where(ul, ol) { padding: 0; list-style: none; }
.fs-root :where(button, a, input, select, textarea) { font: inherit; }
.fs-wrap { max-width: var(--max); margin-inline: auto; padding-inline: var(--pad); }
.fs-sec { padding-block: clamp(56px, 8vw, 112px); }
.fs-head { max-width: 680px; margin: 0 auto clamp(28px, 4vw, 52px); text-align: center; }
.fs-head.is-start { margin-inline: 0; text-align: start; }
.fs-lead { color: var(--muted); margin-top: 10px; }
.fs-btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 3rem; padding: 12px 28px; font-weight: 600; cursor: pointer; text-decoration: none; transition: background .3s, color .3s, border-color .3s, transform .3s; border: 1px solid var(--color-primary, var(--accent)); background: var(--color-primary, var(--accent)); color: var(--color-primary-reverse, #fff); }
.fs-root a.fs-btn, .fs-root button.fs-btn { color: var(--color-primary-reverse, #fff); }
.fs-root a.fs-btn.ghost, .fs-root button.fs-btn.ghost { background: transparent; color: var(--ink); border-color: var(--line); }
.fs-root a.fs-btn.ghost:hover, .fs-root button.fs-btn.ghost:hover { border-color: var(--ink); }
.fs-root a.fs-btn.light, .fs-root button.fs-btn.light { background: #fff; border-color: #fff; color: #1a1a1a; }
.fs-btn:focus-visible, .fs-root a:focus-visible, .fs-root button:focus-visible, .fs-root input:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.fs-rev { opacity: 0; transform: translateY(22px); transition: opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1); transition-delay: calc(var(--i, 0) * 90ms); }
.fs-rev.in { opacity: 1; transform: none; }
.fs-empty { padding: 1.2rem; border: 1px dashed var(--line); color: var(--muted); text-align: center; }
.fs-ph { display: block; width: 100%; height: 100%; min-height: 120px; background: linear-gradient(135deg, var(--soft), var(--soft-2)); }
.fs-hint { font-size: .72rem; color: var(--muted); }
.fs-kicker { display: inline-flex; align-items: center; gap: 10px; margin: 0 0 8px; color: var(--accent); font-size: .92rem; font-weight: 800; }
.fs-kicker::before { content: ""; width: 12px; height: 18px; border: 3px solid var(--accent-2); border-top: 0; border-radius: 0 0 10px 10px; border-inline-start-color: transparent; }
.fs-dk .fs-kicker { color: #6cc1cb; }
.fs-h2 { font-family: var(--display); font-weight: 800; font-size: clamp(2rem, 5vw, 3.2rem); line-height: 1.3; }
.fs-btn { border-radius: 999px; padding-inline: 28px; font-weight: 800; }
.fs-btn:hover { transform: translateY(-2px); }
@media (prefers-reduced-motion: reduce) {
  .fs-rev { opacity: 1; transform: none; transition: none; }
  .fs-root *, .fs-root *::before, .fs-root *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
}
`;

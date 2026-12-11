// The sabor theme's page: one Form, four styles, each light or dark. Paper and Riso draw it (a print of the scene,
// and the same print in two inks); Sanctum and Ink model it (glazed porcelain, and the model cel-shaded with ink
// lines). The page's markup is the Form: the head (figure.head), the places it holds ([data-places] li), the
// card's small lines ([data-card] lists) and the days (the activity grid). The scene (assets/<scene>/scene.json)
// says where each place floats when the head opens. No style adds a word of its own.

const root = document.documentElement;
const ROOT = new URL(".", import.meta.url);            // …/sabor/
const SITE = new URL("../", ROOT);                      // the site's root
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lang = (root.lang || "en").toLowerCase();
const L = (map) => map[lang.split("-")[0]] ?? map.en;

// ------------------------------------------------------------------ the theme's few words, in the page's language
const motto = L({
  en: "One thing, many styles.", pt: "Uma coisa, muitos estilos.", es: "Una cosa, muchos estilos.",
  fr: "Une chose, plusieurs styles.", de: "Ein Ding, viele Stile.", it: "Una cosa, molti stili.",
  nl: "Eén ding, veel stijlen.", pl: "Jedna rzecz, wiele stylów.", ru: "Одна вещь, много стилей.",
  uk: "Одна річ, багато стилів.", tr: "Tek şey, birçok üslup.", ar: "شيء واحد، أساليب كثيرة.",
  hi: "एक चीज़, कई शैलियाँ।", zh: "一样东西，许多风格。", ja: "ひとつのもの、たくさんの様式。", ko: "하나의 것, 여러 스타일.",
});
const WORDS = {
  style: L({ en: "Style", pt: "Estilo", es: "Estilo", fr: "Style", de: "Stil", it: "Stile", nl: "Stijl", pl: "Styl", ru: "Стиль",
    uk: "Стиль", tr: "Üslup", ar: "الأسلوب", hi: "शैली", zh: "风格", ja: "様式", ko: "스타일" }),
  light: L({ en: "Light", pt: "Claro", es: "Claro", fr: "Clair", de: "Hell", it: "Chiaro", nl: "Licht", pl: "Jasny", ru: "Светлый",
    uk: "Світлий", tr: "Açık", ar: "فاتح", hi: "हल्का", zh: "浅色", ja: "ライト", ko: "밝게" }),
  dark: L({ en: "Dark", pt: "Escuro", es: "Oscuro", fr: "Sombre", de: "Dunkel", it: "Scuro", nl: "Donker", pl: "Ciemny", ru: "Тёмный",
    uk: "Темний", tr: "Koyu", ar: "داكن", hi: "गहरा", zh: "深色", ja: "ダーク", ko: "어둡게" }),
  auto: L({ en: "Auto", pt: "Auto", es: "Auto", fr: "Auto", de: "Auto", it: "Auto", nl: "Auto", pl: "Auto", ru: "Авто",
    uk: "Авто", tr: "Otomatik", ar: "تلقائي", hi: "स्वतः", zh: "自动", ja: "自動", ko: "자동" }),
  design: L({ en: "Design", pt: "Design", es: "Diseño", fr: "Design", de: "Design", it: "Design", nl: "Ontwerp", pl: "Wygląd",
    ru: "Оформление", uk: "Оформлення", tr: "Tasarım", ar: "التصميم", hi: "डिज़ाइन", zh: "设计", ja: "デザイン", ko: "디자인" }),
  hint: L({ en: "Drag to turn · touch a place", pt: "Arraste para girar · toque num lugar", es: "Arrastra para girar · toca un lugar",
    fr: "Glissez pour tourner · touchez un lieu", de: "Ziehen zum Drehen · einen Ort berühren", it: "Trascina per ruotare · tocca un luogo",
    nl: "Sleep om te draaien · raak een plek aan", pl: "Przeciągnij, aby obrócić · dotknij miejsca", ru: "Тяните, чтобы вращать · коснитесь места",
    uk: "Тягніть, щоб обертати · торкніться місця", tr: "Çevirmek için sürükle · bir yere dokun", ar: "اسحب للتدوير · المس مكانًا",
    hi: "घुमाने के लिए खींचें · किसी जगह को छुएँ", zh: "拖动旋转 · 轻触一个地方", ja: "ドラッグで回す · 場所に触れる", ko: "끌어서 돌리기 · 장소를 누르세요" }),
  close: L({ en: "Close", pt: "Fechar", es: "Cerrar", fr: "Fermer", de: "Schließen", it: "Chiudi", nl: "Sluiten", pl: "Zamknij", ru: "Закрыть",
    uk: "Закрити", tr: "Kapat", ar: "إغلاق", hi: "बंद करें", zh: "关闭", ja: "閉じる", ko: "닫기" }),
};
const m = document.querySelector("[data-motto]"); if (m) m.textContent = motto;
for (const w of document.querySelectorAll("[data-word]")) w.textContent = WORDS[w.dataset.word] || w.textContent;

// the bar's menus (language, design): one open at a time, closed by a click elsewhere or Escape
const menus = () => document.querySelectorAll("details.language-menu[open], details.design-menu[open]");
document.addEventListener("click", (e) => menus().forEach((d) => { if (!d.contains(e.target)) d.open = false; }));
addEventListener("keydown", (e) => { if (e.key === "Escape") menus().forEach((d) => { d.open = false; d.querySelector("summary")?.focus(); }); });
for (const d of document.querySelectorAll("details.language-menu, details.design-menu"))
  d.addEventListener("toggle", () => { if (d.open) menus().forEach((o) => { if (o !== d) o.open = false; }); });

// ------------------------------------------------------------------ the days
const grid = document.querySelector(".activity.bubbles");
const card = document.querySelector(".day-card");
const dayf = new Intl.DateTimeFormat(lang, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const short = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short" });
const num = new Intl.NumberFormat(lang);
const at = (s) => new Date(s + "T12:00");
const glyph = (i) => (i.querySelector("svg") ? i.querySelector("svg").outerHTML : "");
if (grid) for (const d of grid.querySelectorAll("i[data-d]")) { d.dataset.title = d.title; d.removeAttribute("title"); }

function showDay(d, pinned = false) {
  if (!card) return;
  if (!d) { if (!card.dataset.pinned) card.hidden = true; return; }
  if (card.dataset.pinned && !pinned) return;
  card.innerHTML = "";
  card.dataset.pinned = pinned ? "1" : "";
  const head = document.createElement("div"); head.className = "day-card-head";
  if (d.dataset.f) {
    const b = document.createElement("i"); b.className = "l4"; b.style.cssText = d.style.cssText; b.innerHTML = glyph(d);
    head.append(b);
  }
  const words = document.createElement("div");
  const t = document.createElement("strong"); t.textContent = d.dataset.t || "·";
  const when = document.createElement("span"); when.textContent = dayf.format(at(d.dataset.d));
  words.append(t, when); head.append(words); card.append(head);
  const n = document.createElement("p"); n.className = "day-card-n";
  n.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.6"/><path d="M2 12h6.4M15.6 12H22"/></svg><b>${num.format(+d.dataset.n)}</b>`;
  card.append(n);
  card.hidden = false;
  const c = card.getBoundingClientRect(), r = d.getBoundingClientRect();
  const x = Math.min(Math.max(8, r.left + r.width / 2 - c.width / 2), innerWidth - c.width - 8);
  const y = r.top - c.height - 14 < 8 ? r.bottom + 14 : r.top - c.height - 14;
  card.style.left = x + scrollX + "px"; card.style.top = y + scrollY + "px";
}

// a bubble bursts: droplets fly, a ring spreads, and a new one is blown into its place
function burst(d) {
  const r = d.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const hue = d.style.getPropertyValue("--h") || 300;
  d.classList.remove("pop"); void d.offsetWidth; d.classList.add("pop");
  setTimeout(() => d.classList.remove("pop"), 1400);
  if (reduced) return;
  const fx = document.createElement("div"); fx.className = "burst"; fx.style.cssText = `left:${cx}px;top:${cy}px;--h:${hue}`;
  const ring = document.createElement("b"); fx.append(ring);
  ring.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: .9 }, { transform: "translate(-50%,-50%) scale(2.6)", opacity: 0 }],
    { duration: 650, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" });
  for (let i = 0; i < 12; i++) {
    const s = document.createElement("i"), a = (i / 12) * Math.PI * 2 + Math.random() * .4, dist = 26 + Math.random() * 30;
    const size = 3 + Math.random() * 4; s.style.width = s.style.height = size + "px";
    fx.append(s);
    s.animate([{ transform: "translate(-50%,-50%)", opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * dist}px), calc(-50% + ${Math.sin(a) * dist + 18}px)) scale(.3)`, opacity: 0 }],
      { duration: 600 + Math.random() * 300, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" });
  }
  document.body.append(fx); setTimeout(() => fx.remove(), 1000);
}

if (grid) {
  const scroll = grid.querySelector(".activity-scroll");
  const cells = [...grid.querySelectorAll("i[data-d]")];
  const weeks = [...grid.querySelectorAll(".week")];
  // each bubble knows its place in time: the wave that blows them in, the glint that runs over them, their drift
  weeks.forEach((w, wi) => w.querySelectorAll("i[data-d]").forEach((d) => {
    const dow = at(d.dataset.d).getDay();
    d.style.setProperty("--wave", (wi * 34 + dow * 22) + "ms");
    d.style.setProperty("--wi", wi);
    d.style.setProperty("--drift", (5 + Math.random() * 4).toFixed(2) + "s");
    d.style.setProperty("--phase", (-Math.random() * 8).toFixed(2) + "s");
  }));
  // they are blown in when the days come into view
  const wake = () => grid.classList.add("awake");
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { wake(); io.disconnect(); } }, { threshold: .25 });
    io.observe(grid);
  } else wake();
  // under the pointer the bubbles swell like a lens, and their neighbours make room
  let lensRaf = 0, lensAt = null;
  const lens = () => {
    lensRaf = 0;
    const R = 110;
    for (const d of cells) {
      if (!lensAt) { d.style.removeProperty("--mag"); d.style.removeProperty("--px"); d.style.removeProperty("--py"); continue; }
      const r = d.getBoundingClientRect(), dx = r.left + r.width / 2 - lensAt.x, dy = r.top + r.height / 2 - lensAt.y, dist = Math.hypot(dx, dy);
      if (dist > R) { d.style.removeProperty("--mag"); d.style.removeProperty("--px"); d.style.removeProperty("--py"); continue; }
      const k = 1 - dist / R, k2 = k * k;
      d.style.setProperty("--mag", (1 + .6 * k2).toFixed(3));
      const push = dist > 1 ? 7 * k * (1 - k) * 2 : 0;
      d.style.setProperty("--px", (dx / (dist || 1) * push).toFixed(1) + "px");
      d.style.setProperty("--py", (dy / (dist || 1) * push).toFixed(1) + "px");
    }
  };
  if (!reduced && matchMedia("(hover: hover)").matches) {
    grid.addEventListener("pointermove", (e) => { lensAt = { x: e.clientX, y: e.clientY }; if (!lensRaf) lensRaf = requestAnimationFrame(lens); }, { passive: true });
    grid.addEventListener("pointerleave", () => { lensAt = null; if (!lensRaf) lensRaf = requestAnimationFrame(lens); });
  }
  grid.addEventListener("pointerover", (e) => { const d = e.target.closest("i[data-d]"); if (d && +d.dataset.n) showDay(d); });
  grid.addEventListener("pointerout", (e) => { if (e.target.closest("i[data-d]")) showDay(null); });
  scroll?.addEventListener("scroll", () => { if (card) { card.hidden = true; card.dataset.pinned = ""; } }, { passive: true });
  // a touch bursts the bubble and keeps its card open
  grid.addEventListener("click", (e) => {
    const d = e.target.closest("i[data-f]"); if (!d) return;
    burst(d); showDay(d, true); e.stopPropagation();
  });
  document.addEventListener("click", () => { if (card?.dataset.pinned) { card.dataset.pinned = ""; card.hidden = true; } });
  // the key: a topic under the pointer lifts its days and lets the others fade
  const key = grid.querySelector(".activity-key");
  if (key) {
    const focus = (f) => { if (f) grid.dataset.focus = f; else delete grid.dataset.focus;
      for (const d of cells) d.classList.toggle("lit", !!f && d.dataset.f === f); };
    key.addEventListener("pointerover", (e) => { const li = e.target.closest("li[data-f]"); if (li) focus(li.dataset.f); });
    key.addEventListener("pointerleave", () => focus(grid.dataset.pin || null));
    key.addEventListener("click", (e) => {
      const li = e.target.closest("li[data-f]"); if (!li) return;
      grid.dataset.pin = grid.dataset.pin === li.dataset.f ? "" : li.dataset.f; focus(grid.dataset.pin || null);
    });
    for (const li of key.querySelectorAll("li[data-f]")) { li.tabIndex = 0; li.addEventListener("focus", () => focus(li.dataset.f)); li.addEventListener("blur", () => focus(grid.dataset.pin || null)); }
  }
  // the hero: the last five days of work, the newest named
  const recent = [...grid.querySelectorAll("i[data-f]")].slice(-5);
  const hero = document.querySelector("[data-lately]");
  if (recent.length && hero) {
    const stack = document.createElement("span"); stack.className = "stack";
    for (const d of recent) {
      const b = document.createElement("i"); b.className = "l4"; b.style.cssText = d.style.cssText; b.innerHTML = glyph(d); b.title = d.dataset.t;
      stack.append(b);
    }
    const latest = recent[recent.length - 1];
    const label = document.createElement("span"); label.textContent = latest.dataset.t;
    const when = document.createElement("small"); when.textContent = short.format(at(latest.dataset.d));
    hero.append(stack, label, when); hero.hidden = false;
  }
}

// ------------------------------------------------------------------ the design: a style and a mode
const STYLES = { paper: "2d", riso: "2d", sanctum: "3d", ink: "3d" };
const NAMES = { paper: "Paper", riso: "Riso", sanctum: "Sanctum", ink: "Ink" };
const menu = document.querySelector("details.design-menu");
let style = STYLES[root.dataset.style] ? root.dataset.style : "paper";
let pref = root.dataset.pref || "auto";
const dark = matchMedia("(prefers-color-scheme: dark)");
const modeOf = (p) => (p === "auto" ? (dark.matches ? "dark" : "light") : p);
function markMenu() {
  if (!menu) return;
  menu.querySelector(".design-name").textContent = NAMES[style];
  menu.querySelector("summary").setAttribute("aria-label", `${WORDS.design}: ${NAMES[style]}, ${WORDS[modeOf(pref)]}`);
  for (const b of menu.querySelectorAll("[data-style]")) b.setAttribute("aria-checked", String(b.dataset.style === style));
  for (const b of menu.querySelectorAll("[data-mode]")) b.setAttribute("aria-checked", String(b.dataset.mode === pref));
  // each style's chip shows its colours in the mode in use
  for (const b of menu.querySelectorAll(".design-styles [data-style]")) b.querySelector(".chip").className = `chip look-${b.dataset.style}-${root.dataset.mode}`;
}
markMenu();

const figure = document.querySelector("figure.head[data-scene]");
let scene = null, engine = null, enginePromise = null, plate = null, busy = false;
const webgl = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } })();

// the head on the card: its drawing, the frame the model is drawn in, the door into the head
if (figure) {
  root.classList.add("has-head");
  const base = new URL(`assets/${figure.dataset.scene}/`, SITE);
  scene = fetch(new URL("scene.json", base)).then((r) => r.json()).then((s) => ({ ...s, base }));
  const frame = document.createElement("button");
  frame.type = "button"; frame.className = "head-frame";
  frame.setAttribute("aria-label", figure.querySelector("figcaption")?.textContent || "Open");
  const img = document.createElement("img");
  img.className = "art"; img.alt = ""; img.decoding = "async";
  scene.then((s) => { img.src = new URL(s.head.art, s.base).href; new Image().src = new URL(s.head.art_open, s.base).href; });
  frame.append(img);
  figure.prepend(frame);
  frame.addEventListener("click", () => openPlate());
  frame.addEventListener("pointerenter", () => engine?.peek(true));
  frame.addEventListener("pointerleave", () => engine?.peek(false));
  // the card: the page's first lines and the head, side by side; under the links, the small lines
  const main = document.querySelector("main");
  const cardEl = document.createElement("section"); cardEl.className = "card";
  const info = document.createElement("div"); info.className = "card-info";
  for (const el of [...main.children]) { if (el === figure) break; info.append(el); }
  const links = document.querySelector(".bar .links");
  if (links) info.append(links);
  const fine = document.createElement("dl"); fine.className = "card-fine";
  for (const ul of document.querySelectorAll("ul[data-card]")) {
    const dt = document.createElement("dt"); dt.textContent = headingOf(ul);
    const dd = document.createElement("dd");
    for (const a of ul.querySelectorAll("a")) {
      const l = document.createElement("a"); l.href = a.href; l.rel = "noopener";
      const t = a.querySelector(".row-title")?.textContent || a.textContent;
      const sub = a.querySelector(".row-subtitle")?.textContent || "";
      l.title = sub ? `${t} · ${sub}` : t;
      l.innerHTML = `<span></span><small></small>`;
      l.firstChild.textContent = t; l.lastChild.textContent = a.querySelector(".suffix")?.textContent || new URL(a.href).host;
      dd.append(l);
    }
    fine.append(dt, dd);
  }
  if (fine.children.length) info.append(fine);
  cardEl.append(figure, info);
  main.prepend(cardEl);
  // the days: their own part of the page, under the card
  if (grid) {
    const days = document.createElement("section"); days.className = "days";
    const h = grid.previousElementSibling && /^H[1-6]$/.test(grid.previousElementSibling.tagName) ? grid.previousElementSibling : null;
    let p = grid.nextElementSibling; while (p && p.tagName !== "P") p = p.nextElementSibling;
    const headEl = document.createElement("header");
    if (h) headEl.append(h);
    if (p) headEl.append(p);
    days.append(headEl, grid);
    cardEl.after(days);
  }
  // a card in depth: it leans toward the pointer
  if (!reduced) cardEl.addEventListener("pointermove", (e) => {
    const r = cardEl.getBoundingClientRect();
    cardEl.style.setProperty("--rx", ((e.clientY - r.top) / r.height - .5) * -2.4 + "deg");
    cardEl.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 3.2 + "deg");
  });
  cardEl.addEventListener("pointerleave", () => { cardEl.style.setProperty("--rx", "0deg"); cardEl.style.setProperty("--ry", "0deg"); });
}

function headingOf(el) {
  let n = el.previousElementSibling;
  while (n && !/^H[1-6]$/.test(n.tagName)) n = n.previousElementSibling;
  return n ? n.textContent.trim() : "";
}

const frameRect = () => {
  const f = figure?.querySelector(".head-frame");
  const r = f ? f.getBoundingClientRect() : { x: innerWidth / 2 - 150, y: 100, width: 300, height: 375 };
  return { x: r.x, y: r.y, w: r.width, h: r.height };
};

function getEngine() {
  if (!enginePromise) enginePromise = Promise.all([scene, import("./sanctum.js?v=9a76a93622")]).then(([s, mod]) =>
    mod.create({ base: s.base, scene: s, draco: new URL("draco/", ROOT).href, frameOf: frameRect, reduced }))
    .then((e) => (engine = e));
  return enginePromise;
}

// the tide: the new look's sky, spreading from the menu (or the head) out
function wash(to, mode, ms, from) {
  const w = document.createElement("div"); w.className = `wash look-${to}-${mode}`;
  const r = from || (() => { const b = (menu?.querySelector("summary") || document.body).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; })();
  const cx = r.x + r.w / 2, cy = r.y + r.h * .45;
  document.body.append(w);
  w.animate([{ clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(150vmax at ${cx}px ${cy}px)` }],
    { duration: reduced ? 1 : ms, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" });
  return new Promise((ok) => setTimeout(() => ok(w), reduced ? 1 : ms));
}
const relook = () => requestAnimationFrame(() => engine?.setLook());

async function setDesign(toStyle = style, toPref = pref, animate = true) {
  const toMode = modeOf(toPref);
  if (busy || (toStyle === style && toMode === root.dataset.mode && toPref === pref) || !STYLES[toStyle]) return;
  busy = true;
  try { localStorage.setItem("sabor-style", toStyle); localStorage.setItem("sabor-mode", toPref); } catch {}
  const from = STYLES[style], kind = STYLES[toStyle];
  const apply = () => { root.dataset.style = toStyle; root.dataset.mode = toMode; root.dataset.pref = toPref; relook(); };
  pref = toPref;
  try {
    if (kind === "3d" && from === "2d" && figure && webgl) {
      if (plate) await closePlate();
      const e = await getEngine();
      e.resume(); e.state.alpha = 1; e.state.ink = 1;
      const w = animate ? wash(toStyle, toMode, 1200) : null;
      setTimeout(() => { apply(); root.classList.add("model-ready"); e.fromInk(animate ? 1300 : 0); }, animate ? 450 : 0);
      if (w) (await w).remove(); else apply();
    } else if (kind === "2d" && from === "3d" && engine) {
      if (plate) await closePlate();
      root.classList.remove("model-ready");               // the drawing comes back under the model
      await engine.toInk(animate ? 800 : 0);
      const w = animate ? wash(toStyle, toMode, 900) : null;
      if (w) { setTimeout(apply, 450); (await w).remove(); }
      apply();
      engine.pause();
    } else {
      const w = animate ? wash(toStyle, toMode, 900) : null;
      if (w) { setTimeout(apply, 450); (await w).remove(); }
      apply();
    }
    style = toStyle;
  } finally { busy = false; markMenu(); }
}
menu?.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-style], button[data-mode]"); if (!b) return;
  if (b.dataset.style) setDesign(b.dataset.style, pref); else setDesign(style, b.dataset.mode);
});
dark.addEventListener("change", () => { if (pref === "auto") { root.dataset.mode = modeOf("auto"); relook(); markMenu(); } });
// a reader who left in 3D comes back in 3D, the model drawn straight away
if (STYLES[style] === "3d") {
  if (figure && webgl) { const s = style; style = "paper"; root.dataset.style = s; requestAnimationFrame(() => { busy = false; setDesign(s, pref, false); }); }
}

// ------------------------------------------------------------------ the open head: its places, touchable
// Each place is a toy in the model (Sanctum, Ink) or in the print (Paper, Riso); its label floats beside it and
// is the link. Paper projects the places through the drawing's camera; the 3D styles ask the model.

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
function project2d(c, p, rect) {
  const e = c.position, t = c.target;
  const f = norm(sub(t, e)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  const d = sub(p, e), x = dot(d, r), y = dot(d, u), z = dot(d, f);
  const k = 1 / Math.tan((c.fov * Math.PI) / 360);
  return { x: rect.x + rect.w / 2 + (x / z) * k * rect.h / 2, y: rect.y + rect.h / 2 - (y / z) * k * rect.h / 2 };
}
// the open stage: a square in the middle of the window (sanctum.js keeps the same one)
function stageFrame() {
  const W = innerWidth, H = innerHeight, top = W < 760 ? 56 : 0, s = Math.min(W, H - top);
  return { x: (W - s) / 2, y: top + (H - top - s) / 2, w: s, h: s };
}
const closeIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`;

function tags(S) {
  const out = [];
  for (const li of document.querySelectorAll("[data-places] li[data-place]")) {
    const a = li.querySelector("a"), id = li.dataset.place, it = S.items?.[id];
    if (!a || !it) continue;
    const el = document.createElement("a");
    el.className = "tag"; el.href = a.href; el.dataset.id = id; el.style.setProperty("--h", it.hue ?? 40);
    el.innerHTML = `<b></b><small></small><span></span>`;
    el.querySelector("b").textContent = li.querySelector(".row-title")?.textContent || "";
    el.querySelector("small").textContent = li.querySelector(".suffix")?.textContent || "";
    el.querySelector("span").textContent = li.querySelector(".row-subtitle")?.textContent || "";
    out.push({ id, el, it });
  }
  return out;
}

async function openPlate() {
  if (plate || !scene || busy) return;
  const S = await scene;
  const three = STYLES[style] === "3d" && engine;
  const el = document.createElement("div");
  el.className = "plate"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", figure.querySelector("figcaption")?.textContent || "");
  el.innerHTML = `<div class="plate-stage"></div><div class="tags"></div>
    <div class="plate-bar"><span class="plate-name"></span><span class="plate-hint"></span><button type="button" class="plate-close">${closeIcon}</button></div>`;
  el.querySelector(".plate-name").textContent = document.querySelector(".card h1")?.firstChild?.textContent.trim() || "";
  el.querySelector(".plate-hint").textContent = WORDS.hint;
  el.querySelector(".plate-close").setAttribute("aria-label", WORDS.close);
  document.body.append(el);
  const stageEl = el.querySelector(".plate-stage"), box = el.querySelector(".tags");
  const items = tags(S);
  items.forEach((it, i) => { it.el.style.setProperty("--i", i); box.append(it.el); });
  plate = { el, items };
  root.classList.add("plate-open");
  requestAnimationFrame(() => el.classList.add("in"));
  // a label stays inside the window; its stem still points at its place
  const putTag = (t, x, y) => {
    const half = t.offsetWidth / 2 + 10, cx = Math.min(Math.max(x, half), innerWidth - half);
    t.style.transform = `translate(${cx.toFixed(1)}px, ${y.toFixed(1)}px)`;
    t.style.setProperty("--stem", (x - cx).toFixed(1) + "px");
  };
  const go = (href) => { el.classList.add("leaving"); setTimeout(() => (location.href = href), reduced ? 0 : 260); };
  if (three) {
    engine.expand();
    engine.onFrame(() => {
      if (!plate) return;
      for (const it of items) {
        const p = engine.project(it.id); if (!p) continue;
        const shown = p.shown > .6 ? 1 : 0;
        putTag(it.el, p.x, p.y);
        it.el.style.setProperty("--shown", shown);
        it.el.classList.toggle("hot", engine.hot === it.id);
        it.el.classList.toggle("behind", p.front < -.2);
      }
    });
    engine.onActivate((id) => { const it = items.find((x) => x.id === id); if (it) go(it.el.href); });
    for (const it of items) {
      it.el.addEventListener("pointerenter", () => { engine.pin(it.id); engine.nudge(it.id); });
      it.el.addEventListener("pointerleave", () => engine.pin(null));
      it.el.addEventListener("focus", () => engine.pin(it.id));
      it.el.addEventListener("blur", () => engine.pin(null));
      it.el.addEventListener("click", (e) => { e.preventDefault(); go(it.el.href); });
    }
  } else {
    // the print: the open drawing, each place a spot to touch, its label above it
    const img = document.createElement("img"); img.className = "plate-art"; img.alt = "";
    img.src = new URL(S.head.art_open, S.base).href; stageEl.append(img);
    const spots = items.map((it) => {
      const a = document.createElement("a"); a.className = "spot"; a.href = it.el.href; a.tabIndex = -1; a.setAttribute("aria-hidden", "true");
      a.style.setProperty("--h", it.it.hue ?? 40);
      a.addEventListener("pointerenter", () => it.el.classList.add("hot")); a.addEventListener("pointerleave", () => it.el.classList.remove("hot"));
      a.addEventListener("click", (e) => { e.preventDefault(); go(a.href); });
      it.el.addEventListener("pointerenter", () => a.classList.add("hot")); it.el.addEventListener("pointerleave", () => a.classList.remove("hot"));
      it.el.addEventListener("click", (e) => { e.preventDefault(); go(it.el.href); });
      stageEl.append(a); return a;
    });
    const place2d = () => {
      const r = stageFrame();
      Object.assign(img.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" });
      items.forEach((it, i) => {
        const a = it.it.at, top = it.it.top ?? .5, s = it.it.scale || 1;
        const lab = project2d(S.open, [a[0], a[1] + top, a[2]], r), c = project2d(S.open, [a[0], a[1] + top * .45, a[2]], r);
        const rr = Math.abs(lab.y - c.y) * 1.25 + 10;
        putTag(it.el, lab.x, lab.y); it.el.style.setProperty("--shown", 1);
        Object.assign(spots[i].style, { left: c.x - rr + "px", top: c.y - rr + "px", width: rr * 2 + "px", height: rr * 2 + "px" });
      });
    };
    requestAnimationFrame(place2d);
    plate.onResize = place2d; addEventListener("resize", place2d);
    stageEl.addEventListener("click", (e) => { if (e.target === stageEl || e.target === img) closePlate(); });
  }
  el.querySelector(".plate-close").addEventListener("click", () => closePlate());
  plate.onKey = (e) => { if (e.key === "Escape") closePlate(); };
  addEventListener("keydown", plate.onKey);
  el.querySelector(".plate-close").focus({ preventScroll: true });
}

async function closePlate() {
  if (!plate) return;
  const p = plate;
  p.el.classList.remove("in"); p.el.classList.add("out");
  removeEventListener("keydown", p.onKey);
  if (p.onResize) removeEventListener("resize", p.onResize);
  if (engine && STYLES[style] === "3d") {
    engine.onFrame(null); engine.onActivate(null); engine.pin(null);
    await engine.collapse();
  } else await new Promise((r) => setTimeout(r, reduced ? 1 : 420));
  plate = null;
  p.el.remove(); root.classList.remove("plate-open");
  figure?.querySelector(".head-frame")?.focus({ preventScroll: true });
}
// coming back from a place (the browser's back button), the page is whole again
addEventListener("pageshow", (e) => { if (e.persisted && plate) { plate.el.remove(); plate = null; root.classList.remove("plate-open"); engine?.collapse(0); } });

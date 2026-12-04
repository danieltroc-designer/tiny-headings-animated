import 'inter-ui/inter-latin.css'; // Inter 3.19, the version the Figma file is set in
import '@fontsource/fira-code/400.css';
import '@fontsource/fira-code/500.css';
import '@fontsource/fira-code/700.css';
import './styles.css';
import './home.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Hero, STARTS } from './hero.js';

/* Everything on the page is in the HTML and visible without JavaScript. Nothing is faded or
   slid in on load. This file only adds behaviour on top: the headline word swap, the demo tabs,
   the capability tooltips, typed section headings, counters and hover details. */

gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add('js');

const DESIGN_WIDTH = 1440;
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const frame = $('#frame');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Frame scaling ---------- */

/* Scale the 1440 px frame down to fit narrower windows. Wider windows keep it at 1:1, centred. */
const fit = () => {
  const scale = Math.min(1, document.documentElement.clientWidth / DESIGN_WIDTH);
  frame.style.zoom = scale === 1 ? '' : scale;
  ScrollTrigger.refresh();
};
window.addEventListener('resize', fit);

/** Position and size of `el` in the frame's own (unscaled) pixels. */
const inFrame = (el) => {
  const f = frame.getBoundingClientRect();
  const k = f.width / frame.offsetWidth || 1;
  const r = el.getBoundingClientRect();
  return { x: (r.left - f.left) / k, y: (r.top - f.top) / k, w: r.width / k, h: r.height / k, k, top: r.top };
};

/* ---------- Navigation ---------- */

const topnav = $('#topnav');
const onScroll = () => topnav.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Links without a destination in this prototype stay put instead of jumping to the top. */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href="#"]');
  if (a) e.preventDefault();
});

/* ---------- Hero headline ---------- */

/* ?start=style3 (or any other option in hero.js) picks a different way to play the headline. */
const wanted = new URLSearchParams(location.search).get('start');
const hero = new Hero({
  h1: $('#h1'),
  lead: $('#lead'),
  measure: $('#measure'),
  reduceMotion,
  start: wanted in STARTS ? wanted : 'type',
});
hero.render('home');

/* ---------- Editor demo tabs ---------- */

const tabsEl = $('#demo-tabs');
const pill = $('.tab-pill', tabsEl);
const tabs = $$('.tab', tabsEl);
const canvas = $('#demo-canvas');
const panels = $$('[data-panel]', canvas);
const caption = $('#demo-caption');

const placePill = (animate = false) => {
  const tab = $('.tab--active', tabsEl);
  const to = { x: tab.offsetLeft, width: tab.offsetWidth };
  if (animate && !reduceMotion) gsap.to(pill, { ...to, duration: 0.45, ease: 'power3.inOut', overwrite: true });
  else gsap.set(pill, to);
};

const showDemo = (name) => {
  const tab = tabs.find((t) => t.dataset.demo === name);
  const panel = panels.find((p) => p.dataset.panel === name);
  if (!tab || !panel || tab.classList.contains('tab--active')) return;

  tabs.forEach((t) => {
    t.classList.toggle('tab--active', t === tab);
    t.setAttribute('aria-selected', String(t === tab));
  });
  placePill(true);

  panels.forEach((p) => (p.hidden = p !== panel));
  canvas.scrollTop = 0;
  const text = panel.dataset.caption;
  if (!reduceMotion) {
    gsap.fromTo(panel, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', clearProps: 'transform' });
    gsap.to(caption, {
      autoAlpha: 0,
      duration: 0.12,
      onComplete: () => {
        caption.textContent = text || ' ';
        gsap.to(caption, { autoAlpha: text ? 1 : 0, duration: 0.25 });
      },
    });
  } else {
    caption.textContent = text || ' ';
  }
};

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => showDemo(tab.dataset.demo));
  tab.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    next.focus();
    showDemo(next.dataset.demo);
  });
});

/* ---------- Capability tooltips: hover, keyboard focus, or tap ---------- */

const tip = $('#tip');
const tipText = $('.tip-text', tip);
let openCap = null;
let lastPointer = 'mouse';

const showTip = (cap) => {
  if (openCap === cap) return;
  openCap?.classList.remove('is-open');
  openCap?.removeAttribute('aria-describedby');
  openCap = cap;
  cap.classList.add('is-open');
  cap.setAttribute('aria-describedby', 'tip');
  tipText.textContent = cap.dataset.tip;
  tip.hidden = false;

  const r = inFrame(cap);
  const tw = tip.offsetWidth;
  const th = tip.offsetHeight;
  const left = Math.max(16, Math.min(r.x - 12, frame.offsetWidth - tw - 16));
  // Above the item by default; below it when the sticky nav would cover the tooltip.
  const above = r.top - (th + 12) * r.k > 72 * r.k + 8;
  tip.classList.toggle('is-below', !above);
  tip.style.left = `${left}px`;
  tip.style.top = `${above ? r.y - th - 10 : r.y + r.h + 10}px`;
  // Checklist items point the arrow at their tick, inline items at their first letters.
  const aim = cap.classList.contains('capi') ? Math.min(24, r.w / 2) : 8;
  tip.style.setProperty('--arrow-x', `${r.x + aim - left}px`);

  gsap.killTweensOf(tip);
  if (reduceMotion) gsap.set(tip, { autoAlpha: 1, y: 0 });
  else gsap.fromTo(tip, { autoAlpha: 0, y: above ? 6 : -6 }, { autoAlpha: 1, y: 0, duration: 0.22, ease: 'power3.out' });
};

const hideTip = () => {
  if (!openCap) return;
  openCap.classList.remove('is-open');
  openCap.removeAttribute('aria-describedby');
  openCap = null;
  gsap.killTweensOf(tip);
  gsap.to(tip, { autoAlpha: 0, duration: reduceMotion ? 0 : 0.14, onComplete: () => !openCap && (tip.hidden = true) });
};

document.addEventListener('pointerdown', (e) => {
  lastPointer = e.pointerType || 'mouse';
  if (openCap && !e.target.closest('.cap, .capi')) hideTip(); // a tap anywhere else closes it
});
$$('.cap, .capi').forEach((cap) => {
  cap.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && showTip(cap));
  cap.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && hideTip());
  cap.addEventListener('focus', () => cap.matches(':focus-visible') && showTip(cap));
  cap.addEventListener('blur', hideTip);
  // Touch has no hover: a tap opens the tooltip and a second tap on the same item closes it.
  cap.addEventListener('click', () => {
    if (lastPointer === 'mouse') return;
    if (openCap === cap) hideTip();
    else showTip(cap);
  });
});
window.addEventListener('keydown', (e) => e.key === 'Escape' && hideTip());

/* ---------- 20 / 80 section: two versions, picked with the floating switch ---------- */

/* "rows" is the default. The choice is remembered in the browser, ?scale=panels (or rows) in the
   address overrides it, and V switches between the two. */
const scaleSwitch = $('#scale-switch');
const scaleButtons = $$('.switch-btn[data-scale]');
const scaleViews = $$('[data-scale-view]');
const scaleSection = $('#enterprise-grade');
const SCALE_KEY = 'tiny-home-scale';
const scaleNames = scaleViews.map((v) => v.dataset.scaleView);

const remembered = () => {
  try {
    return localStorage.getItem(SCALE_KEY);
  } catch {
    return null; // private window
  }
};

const setScale = (name, { user = false } = {}) => {
  if (!scaleNames.includes(name)) return;
  hideTip();
  scaleViews.forEach((v) => (v.hidden = v.dataset.scaleView !== name));
  scaleButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.scale === name)));
  ScrollTrigger.refresh();
  if (!user) return;
  try {
    localStorage.setItem(SCALE_KEY, name);
  } catch {
    /* private window: the choice is just not remembered */
  }
  const view = scaleViews.find((v) => !v.hidden);
  // The two versions differ in height, so bring the block into view when it is off screen.
  const r = view.getBoundingClientRect();
  if (r.bottom < 120 || r.top > window.innerHeight - 120) {
    scaleSection.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }
  if (!reduceMotion) gsap.fromTo(view, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out', clearProps: 'all' });
};

scaleSwitch.hidden = false;
scaleButtons.forEach((b) => b.addEventListener('click', () => setScale(b.dataset.scale, { user: true })));
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 'v' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest?.('input, textarea, [contenteditable]')) return;
  const now = scaleViews.find((v) => !v.hidden).dataset.scaleView;
  setScale(scaleNames[(scaleNames.indexOf(now) + 1) % scaleNames.length], { user: true });
});
setScale(new URLSearchParams(location.search).get('scale') || remembered() || 'rows');

/* ---------- "Fits your stack": the framework chips switch the snippet ---------- */

/* Illustrative snippets for each official integration. React is the one drawn in Figma. */
const s = (text) => `<em>${text}</em>`;
const SNIPPETS = {
  react: {
    file: 'App.jsx',
    lines: [`import { Editor } from ${s("'@tinymce/tinymce-react'")};`, `const init = { plugins: ${s("'powerpaste a11ychecker'")} };`, ' ', `&lt;Editor apiKey=${s('"your-api-key"')} init={init} /&gt;`],
  },
  angular: {
    file: 'app.component.ts',
    lines: [`import { EditorComponent } from ${s("'@tinymce/tinymce-angular'")};`, `init = { plugins: ${s("'powerpaste a11ychecker'")} };`, ' ', `&lt;editor apiKey=${s('"your-api-key"')} [init]=${s('"init"')}&gt;&lt;/editor&gt;`],
  },
  vue: {
    file: 'App.vue',
    lines: [`import Editor from ${s("'@tinymce/tinymce-vue'")};`, `const init = { plugins: ${s("'powerpaste a11ychecker'")} };`, ' ', `&lt;Editor api-key=${s('"your-api-key"')} :init=${s('"init"')} /&gt;`],
  },
  svelte: {
    file: 'App.svelte',
    lines: [`import Editor from ${s("'@tinymce/tinymce-svelte'")};`, `const conf = { plugins: ${s("'powerpaste a11ychecker'")} };`, ' ', `&lt;Editor apiKey=${s('"your-api-key"')} {conf} /&gt;`],
  },
  blazor: {
    file: 'Editor.razor',
    lines: ['@using TinyMCE.Blazor', ' ', `&lt;Editor ApiKey=${s('"your-api-key"')}`, `  Conf="@(new() { [${s('"plugins"')}] = ${s('"powerpaste a11ychecker"')} })" /&gt;`],
  },
};

const code = $('#stack-code');
const codeFile = $('.code-file', code);
const codeLines = $$('.cl', code);
const chips = $$('#stack-chips button');

const showSnippet = (fw) => {
  const snippet = SNIPPETS[fw];
  if (!snippet) return;
  chips.forEach((c) => {
    const on = c.dataset.fw === fw;
    c.classList.toggle('is-active', on);
    c.setAttribute('aria-pressed', String(on));
  });
  codeFile.textContent = snippet.file;
  gsap.killTweensOf(codeLines);
  codeLines.forEach((line, i) => (line.innerHTML = snippet.lines[i]));
  if (reduceMotion) return;
  // Typed line by line: each line is revealed one character at a time.
  let at = 0;
  codeLines.forEach((line) => {
    const chars = line.textContent.trim().length;
    gsap.set(line, { '--reveal': '0%' });
    if (!chars) return gsap.set(line, { '--reveal': '100%' });
    const duration = Math.min(0.5, chars * 0.011);
    gsap.to(line, { '--reveal': '100%', duration, ease: `steps(${chars})`, delay: at });
    at += duration + 0.05;
  });
};
chips.forEach((chip) => chip.addEventListener('click', () => !chip.classList.contains('is-active') && showSnippet(chip.dataset.fw)));

/* ---------- Small hover scenes on the Why cards ---------- */

const hoverScene = (card, build) => {
  if (!card || reduceMotion) return;
  const tl = build(gsap.timeline({ paused: true }));
  card.addEventListener('mouseenter', () => tl.play());
  card.addEventListener('mouseleave', () => tl.reverse());
};

// Paste clean-up: the Word markup is struck out and the clean tag steps forward.
hoverScene($('#card-paste'), (tl) =>
  tl
    .to('#card-paste .snip-old', { textDecorationColor: '#9ea1ab', opacity: 0.55, duration: 0.3, ease: 'power2.out' })
    .fromTo('#card-paste .snip-line--plus', { x: 0 }, { x: 4, backgroundColor: 'rgba(0, 47, 230, 0.1)', duration: 0.3, ease: 'back.out(2)' }, '-=0.1'),
);

// Config: the two plugin lines light up one after the other.
hoverScene($('#card-config'), (tl) =>
  tl.to('#card-config .snip-row--hl', { x: 4, backgroundColor: 'rgba(0, 47, 230, 0.1)', duration: 0.25, ease: 'power2.out', stagger: 0.09 }),
);

// Infrastructure: the three parts are picked out left to right.
hoverScene($('#card-infra'), (tl) => tl.to('#card-infra .infra-cell', { color: '#002fe6', duration: 0.2, stagger: 0.1 }));

/* ---------- Section headings: the highlighted phrase is typed when it scrolls into view ---------- */

const jitter = (i) => 0.05 + ((i * 37) % 11) / 400; // steady, slightly uneven rhythm

const typeHeading = (hl) => {
  const textEl = $('.hl-text', hl);
  const caret = $('.hl-caret', hl);
  const flag = $('.hl-flag', hl);
  const node = textEl.firstChild;
  const text = node.textContent;
  const full = textEl.offsetWidth;
  const k = textEl.getBoundingClientRect().width / full || 1;
  const range = document.createRange();
  const widths = [0];
  for (let i = 1; i <= text.length; i++) {
    range.setStart(node, 0);
    range.setEnd(node, i);
    widths.push(range.getBoundingClientRect().width / k);
  }

  caret.classList.remove('is-blinking');
  const tl = gsap.timeline({ onComplete: () => caret.classList.add('is-blinking') });
  tl.set(textEl, { '--reveal': '0px' }).set(caret, { x: -full }).fromTo(flag, { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(2.4)' }, 0);
  let t = 0.38;
  for (let i = 1; i <= text.length; i++) {
    tl.set(textEl, { '--reveal': i === text.length ? '110%' : `${widths[i] + 0.5}px` }, t);
    tl.to(caret, { x: widths[i] - full, duration: 0.05, ease: 'power3.out' }, t);
    t += jitter(i) + (text[i - 1] === ' ' ? 0.04 : 0);
  }
  return tl;
};

/* ---------- Testimonial figures count up when they scroll into view ---------- */

const countUp = (el) => {
  const end = Number(el.dataset.count);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const state = { value: 0 };
  gsap.to(state, { value: end, duration: 1.4, ease: 'power2.out', onUpdate: () => (el.textContent = prefix + Math.round(state.value) + suffix) });
};

/* ---------- Closing headline: the selection sweeps across the last phrase ---------- */

const sweepSelection = () => {
  const sel = $('#cta-sel');
  const caret = $('.hl-caret--white');
  const flag = $('.hl-flag', caret);
  const w = sel.offsetWidth;
  gsap
    .timeline({ onComplete: () => caret.classList.add('is-blinking') })
    .set(sel, { '--sel': '0%' })
    .set(caret, { x: -w })
    .fromTo(flag, { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(2.4)' })
    .to(sel, { '--sel': '100%', duration: 0.7, ease: 'power2.inOut' }, 0.35)
    .to(caret, { x: 0, duration: 0.7, ease: 'power2.inOut' }, 0.35);
};

/* ---------- Start ---------- */

const once = (trigger, start, onEnter) => ScrollTrigger.create({ trigger, start, once: true, onEnter });

const init = () => {
  fit();
  placePill();
  if (reduceMotion) return;
  $$('.sec .hl').forEach((hl) => once(hl, 'top 88%', () => typeHeading(hl)));
  $$('.result-num').forEach((el) => once(el, 'top 90%', () => countUp(el)));
  once('#cta-sel', 'top 85%', sweepSelection);
};

/* Draw at once, then again when the typefaces have loaded, because the headline highlight,
   the tab pill and the typed headings are all sized from measured text. */
fit();
placePill();
Promise.all([document.fonts.load('600 64px Inter'), document.fonts.load('600 48px Inter'), document.fonts.load('500 14px Inter')]).then(() => {
  hero.render('home');
  init();
});

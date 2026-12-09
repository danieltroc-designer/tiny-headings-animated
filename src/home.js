import 'inter-ui/inter-latin.css'; // Inter 3.19, the version the Figma file is set in
import '@fontsource/fira-code/400.css';
import '@fontsource/fira-code/500.css';
import '@fontsource/fira-code/700.css';
import './styles.css';
import './home.css';
import gsap from 'gsap';
import { Hero, STARTS } from './hero.js';
import { $, $$, frame, reduceMotion, fit, inFrame, typeHeading, countUp, once } from './common.js';

/* Everything on the page is in the HTML and visible without JavaScript. Nothing is faded or
   slid in on load. This file only adds behaviour on top: the headline word swap, the demo tabs,
   the capability tooltips, typed section headings, counters and hover details. */

/* The scaled frame, the sticky navigation, typed headings and counting figures are shared with
   the other full-page prototypes: see common.js. */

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
  if (!reduceMotion) gsap.fromTo(panel, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', clearProps: 'transform' });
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
  // The arrow points at the item's tick.
  tip.style.setProperty('--arrow-x', `${r.x + 8 - left}px`);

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
  if (openCap && !e.target.closest('.cap')) hideTip(); // a tap anywhere else closes it
});
$$('.cap').forEach((cap) => {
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

/* ---------- "Fits your stack": the framework chips switch the snippet ---------- */

/* One sample per official integration, each exactly four lines so the box never changes size.
   React is the one drawn in Figma; the others follow the TinyMCE docs for that integration.
   Colours: k keyword, c component, s string, p property, d punctuation (the .t-* rules in home.css). */
const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const token = (type) => (text) => `<b class="t-${type}">${esc(text)}</b>`;
const [k, c, s, p, d] = ['k', 'c', 's', 'p', 'd'].map(token);
const plugins = "'powerpaste a11ychecker'";
const SNIPPETS = {
  react: {
    file: 'App.jsx',
    lines: [
      `${k('import')} ${d('{')} Editor ${d('}')} ${k('from')} ${s("'@tinymce/tinymce-react'")}${d(';')}`,
      `${k('const')} init ${d('=')} ${d('{')} ${p('plugins')}${d(':')} ${s(plugins)} ${d('};')}`,
      ' ',
      `${d('<')}${c('Editor')} ${p('apiKey')}${d('=')}${s('"your-api-key"')} ${p('init')}${d('={')}init${d('}')} ${d('/>')}`,
    ],
  },
  angular: {
    file: 'app.component.ts',
    lines: [
      `${k('import')} ${d('{')} EditorComponent ${d('}')} ${k('from')} ${s("'@tinymce/tinymce-angular'")}${d(';')}`,
      `init ${d('=')} ${d('{')} ${p('plugins')}${d(':')} ${s(plugins)} ${d('};')}`,
      ' ',
      `${d('<')}${c('editor')} ${p('apiKey')}${d('=')}${s('"your-api-key"')} ${p('[init]')}${d('=')}${s('"init"')}${d('></')}${c('editor')}${d('>')}`,
    ],
  },
  vue: {
    file: 'App.vue',
    lines: [
      `${k('import')} Editor ${k('from')} ${s("'@tinymce/tinymce-vue'")}${d(';')}`,
      `${k('const')} init ${d('=')} ${d('{')} ${p('plugins')}${d(':')} ${s(plugins)} ${d('};')}`,
      ' ',
      `${d('<')}${c('Editor')} ${p('api-key')}${d('=')}${s('"your-api-key"')} ${p(':init')}${d('=')}${s('"init"')} ${d('/>')}`,
    ],
  },
  svelte: {
    file: 'App.svelte',
    lines: [
      `${k('import')} Editor ${k('from')} ${s("'@tinymce/tinymce-svelte'")}${d(';')}`,
      `${k('const')} conf ${d('=')} ${d('{')} ${p('plugins')}${d(':')} ${s(plugins)} ${d('};')}`,
      ' ',
      `${d('<')}${c('Editor')} ${p('apiKey')}${d('=')}${s('"your-api-key"')} ${d('{')}conf${d('}')} ${d('/>')}`,
    ],
  },
  // Blazor takes its options as a dictionary passed to Conf, declared in the @code block.
  blazor: {
    file: 'Editor.razor',
    lines: [
      `${k('@using')} TinyMCE.Blazor`,
      `${d('<')}${c('Editor')} ${p('ApiKey')}${d('=')}${s('"your-api-key"')} ${p('Conf')}${d('=')}${s('"@conf"')} ${d('/>')}`,
      `${k('@code')} ${d('{')} ${c('Dictionary')}${d('<')}${k('string')}${d(',')} ${k('object')}${d('>')} conf ${d('=')} ${k('new')}${d('()')}`,
      `  ${d('{')} ${d('{')} ${s('"plugins"')}${d(',')} ${s('"powerpaste a11ychecker"')} ${d('}')} ${d('};')} ${d('}')}`,
    ],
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

// Paste clean-up: the Word markup fades back and the clean tag steps forward.
hoverScene($('#card-paste'), (tl) =>
  tl
    .to('#card-paste .snip-line--minus', { opacity: 0.45, duration: 0.3, ease: 'power2.out' })
    .fromTo('#card-paste .snip-line--plus', { x: 0 }, { x: 4, backgroundColor: 'rgba(102, 215, 181, 0.16)', duration: 0.3, ease: 'back.out(2)' }, '-=0.1'),
);

// Config: the two plugin lines light up one after the other.
hoverScene($('#card-config'), (tl) =>
  tl.to('#card-config .snip-row--hl', { x: 4, backgroundColor: 'rgba(102, 215, 181, 0.16)', duration: 0.25, ease: 'power2.out', stagger: 0.09 }),
);

// Infrastructure: the three tags are picked out left to right.
hoverScene($('#card-infra'), (tl) => tl.to('#card-infra .infra-tag', { color: '#002fe6', borderColor: '#99acf5', duration: 0.2, stagger: 0.1 }));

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

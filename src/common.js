import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/* Behaviour shared by the full-page prototypes (home.html, contact-sales.html): the scaled
   1440 px frame, the sticky navigation, typed section headings and counting figures. */

gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add('js');

const DESIGN_WIDTH = 1440;
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const frame = $('#frame');
export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Frame scaling ---------- */

/* Scale the 1440 px frame down to fit narrower windows. Wider windows keep it at 1:1, centred. */
export const fit = () => {
  const scale = Math.min(1, document.documentElement.clientWidth / DESIGN_WIDTH);
  frame.style.zoom = scale === 1 ? '' : scale;
  ScrollTrigger.refresh();
};
window.addEventListener('resize', fit);

/** Position and size of `el` in the frame's own (unscaled) pixels. */
export const inFrame = (el) => {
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

/* ---------- Section headings: the highlighted phrase is typed when it scrolls into view ---------- */

const jitter = (i) => 0.05 + ((i * 37) % 11) / 400; // steady, slightly uneven rhythm

export const typeHeading = (hl) => {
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

export const countUp = (el) => {
  const end = Number(el.dataset.count);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const state = { value: 0 };
  gsap.to(state, { value: end, duration: 1.4, ease: 'power2.out', onUpdate: () => (el.textContent = prefix + Math.round(state.value) + suffix) });
};

/** Run `onEnter` once, the first time `trigger` scrolls into view. */
export const once = (trigger, start, onEnter) => ScrollTrigger.create({ trigger, start, once: true, onEnter });

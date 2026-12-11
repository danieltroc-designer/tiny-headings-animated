import 'inter-ui/inter-latin.css'; // Inter 3.19, the version the Figma file is set in
import './styles.css';
import './home.css';
import './contact.css';
import gsap from 'gsap';
import { $, $$, reduceMotion, fit, typeHeading, countUp, once } from './common.js';

/* Everything on the page is in the HTML and visible without JavaScript: the headline, the form
   and every FAQ answer. This file only adds behaviour on top: the headline selection, form
   checks and confirmation, the FAQ accordion, typed section headings, counters and hover
   details. The scaled frame and the sticky navigation come from common.js. */

/* ---------- Headline: the selection is dragged across "a real human" ---------- */

const sweepHeadline = () => {
  const sel = $('#c-sel');
  const caret = $('#c-caret');
  const flag = $('.c-flag', caret);
  const w = sel.offsetWidth;
  caret.classList.remove('is-blinking');
  gsap
    .timeline({
      onComplete: () => {
        gsap.set(sel, { '--sel': '9999px' });
        caret.classList.add('is-blinking');
      },
    })
    .set(sel, { '--sel': '0px' })
    .set(caret, { x: -w - 5 })
    .fromTo(flag, { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(2.4)' })
    .to(sel, { '--sel': `${w}px`, duration: 0.8, ease: 'power2.inOut' }, 0.4)
    .to(caret, { x: 0, duration: 0.8, ease: 'power2.inOut' }, 0.4);
};

/* ---------- Form: checks the required fields, then shows a confirmation ---------- */

/* Nothing is sent anywhere. Error messages are the browser's own, so no copy is invented here. */
const form = $('#contact-form');
const formBody = $('#form-body');
const formDone = $('#form-done');
const fields = $$('input, textarea', form);

const check = (field) => {
  const wrap = field.closest('.field');
  let message = $('.field-error', wrap);
  if (field.validity.valid) {
    wrap.classList.remove('has-error');
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
    message?.remove();
    return true;
  }
  if (!message) {
    message = document.createElement('p');
    message.className = 'field-error';
    message.id = `${field.id}-error`;
    wrap.append(message);
  }
  message.textContent = field.validationMessage;
  wrap.classList.add('has-error');
  field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-describedby', message.id);
  return false;
};

fields.forEach((field) => {
  field.addEventListener('blur', () => {
    if (field.value || field.closest('.field').classList.contains('has-error')) check(field);
  });
  field.addEventListener('input', () => {
    if (field.closest('.field').classList.contains('has-error')) check(field);
  });
});

const swap = (from, to, focus) => {
  if (reduceMotion) {
    from.hidden = true;
    to.hidden = false;
    focus?.focus({ preventScroll: true });
    return;
  }
  gsap.to(from, {
    opacity: 0,
    y: -8,
    duration: 0.2,
    ease: 'power1.in',
    onComplete: () => {
      from.hidden = true;
      gsap.set(from, { clearProps: 'opacity,transform' });
      to.hidden = false;
      focus?.focus({ preventScroll: true });
      gsap.from(to, { opacity: 0, y: 12, duration: 0.4, ease: 'power2.out', clearProps: 'opacity,transform' });
      const mark = $('.form-done-mark', to);
      if (mark) gsap.from(mark, { scale: 0.4, duration: 0.6, ease: 'back.out(2.2)', clearProps: 'transform' });
    },
  });
};

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const invalid = fields.filter((field) => !check(field));
  if (invalid.length) {
    invalid[0].focus();
    if (!reduceMotion) gsap.fromTo(invalid, { x: -5 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.3)', clearProps: 'transform' });
    return;
  }
  const first = $('#f-first').value.trim();
  const title = $('#form-done-title');
  title.textContent = first ? `Thanks, ${first}.` : 'Thanks.';
  title.tabIndex = -1;
  swap(formBody, formDone, title);
});

$('#form-again').addEventListener('click', () => {
  form.reset();
  swap(formDone, formBody, $('#f-first'));
});

/* "Contact Sales" in the navigation and "Talk to sales" on the stories lead back to the form. */
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href="#contact-form"]');
  if (!link) return;
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  const target = formBody.hidden ? $('#form-again') : $('#f-first');
  target.focus({ preventScroll: true });
  if (!reduceMotion) {
    gsap.fromTo(form, { boxShadow: '0 16px 40px rgb(0 8 79 / 0.08), 0 0 0 0px rgb(0 47 230 / 0.35)' }, { boxShadow: '0 16px 40px rgb(0 8 79 / 0.08), 0 0 0 10px rgb(0 47 230 / 0)', duration: 0.9, delay: 0.25, ease: 'power2.out', clearProps: 'boxShadow' });
  }
});

/* ---------- FAQ: one click opens or closes an answer ---------- */

$$('.faq-item').forEach((item) => {
  const button = $('.faq-q button', item);
  const panel = $('.faq-a', item);
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    gsap.killTweensOf(panel);
    if (reduceMotion) {
      item.classList.toggle('is-open', open);
      gsap.set(panel, { clearProps: 'height,visibility' });
      return;
    }
    if (open) {
      const from = panel.offsetHeight;
      item.classList.add('is-open');
      gsap.fromTo(panel, { height: from }, { height: 'auto', duration: 0.4, ease: 'power2.out', clearProps: 'height' });
      gsap.fromTo($('p', panel), { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.35, delay: 0.05, ease: 'power2.out', clearProps: 'opacity,transform' });
    } else {
      /* The icon turns at once; the row keeps its room until the answer has closed. */
      gsap.set(panel, { height: panel.offsetHeight, visibility: 'visible' });
      item.classList.remove('is-open');
      gsap.to(panel, { height: 0, duration: 0.3, ease: 'power2.inOut', clearProps: 'height,visibility' });
    }
  });
});

/* ---------- Reason cards: the icon is redrawn on hover ---------- */

$$('.reason').forEach((card) => {
  const path = $('.reason-icon path', card);
  card.addEventListener('mouseenter', () => {
    if (reduceMotion) return;
    gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut', overwrite: true });
  });
});

/* ---------- Start ---------- */

let started = false;
const init = () => {
  fit();
  if (reduceMotion || started) return;
  started = true;
  sweepHeadline();
  $$('.sec .hl').forEach((hl) => once(hl, 'top 88%', () => typeHeading(hl)));
  $$('.result-num').forEach((el) => once(el, 'top 90%', () => countUp(el)));
};

/* Draw at once, then start when the typefaces have loaded, because the headline selection and
   the typed headings are sized from measured text. */
fit();
Promise.all([document.fonts.load('600 64px Inter'), document.fonts.load('600 48px Inter')]).then(init, init);

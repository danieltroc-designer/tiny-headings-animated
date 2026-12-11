# Animation instructions

How every animation on the homepage (`/home.html`) and the Contact Sales page
(`/contact-sales.html`) behaves, with its trigger, duration, delay and easing. The values are
read from the prototype code, so the prototype and this file say the same thing. Times are in
milliseconds here; the code (GSAP) writes them in seconds.

## Ground rules

- **Nothing fades or slides in when the page loads or when a section scrolls into view.** All
  content is in the HTML and visible at once, with or without JavaScript. Animation is only
  added on top of content that is already there.
- **Scroll animations play once.** They start when the element enters the viewport and do not
  replay when the visitor scrolls back.
- **Only things you can click react to hover.** The Why TinyMCE cards are not links, so they
  have no hover state.
- **Reduced motion is respected.** See [Reduced motion](#reduced-motion).
- Wait for the web fonts before starting the headline and heading animations
  (`document.fonts.load`). Their positions are measured from the rendered text.

## Easing

One curve is used for every hover movement in CSS:

```css
--ease: cubic-bezier(0.2, 0.7, 0.2, 1);
```

Colour changes (text, background, border) use the browser default `ease`.

The scripted animations use GSAP easings. If you build without GSAP, these are the closest CSS
curves. `back` and `elastic` overshoot and have no exact CSS equivalent: the `back` curves below
overshoot by the same amount but are approximations, and `elastic` needs a spring or keyframes.

| GSAP | Feels like | Closest CSS |
| --- | --- | --- |
| `power1.in` | gentle start | `cubic-bezier(0.11, 0, 0.5, 0)` |
| `power2.in` | slow start, fast end | `cubic-bezier(0.32, 0, 0.67, 0)` |
| `power2.out` | fast start, soft landing | `cubic-bezier(0.33, 1, 0.68, 1)` |
| `power2.inOut` | soft start and end | `cubic-bezier(0.65, 0, 0.35, 1)` |
| `power3.out` | very fast start, long soft landing | `cubic-bezier(0.25, 1, 0.5, 1)` |
| `power3.inOut` | stronger soft start and end | `cubic-bezier(0.76, 0, 0.24, 1)` |
| `back.out(2.2)` | pops about 15% past its size, then settles | about `cubic-bezier(0.34, 1.73, 0.64, 1)` |
| `back.out(2.4)` | pops about 18% past its size | about `cubic-bezier(0.34, 1.8, 0.64, 1)` |
| `back.out(3)` | pops about 25% past its size | about `cubic-bezier(0.34, 2, 0.64, 1)` |
| `elastic.out(1.2, 0.3)` | springs back and forth, then rests | spring or keyframes |
| `steps(n)` | jumps in n equal steps, no smoothing | `steps(n)` |

## Timing at a glance

| Kind of change | Duration |
| --- | --- |
| Colour, background, border, opacity on hover | 150 to 200 ms |
| Small movement on hover (lift, arrow, chevron, shadow) | 250 ms |
| Icon movement on hover | 300 to 350 ms |
| Content appearing after a click (demo panel, FAQ answer, confirmation) | 400 ms |
| Content leaving after a click | 140 to 300 ms |
| A selection sweeping across a phrase | 320 ms in the hero, 700 to 800 ms in headings |
| One typed character | 50 to 75 ms |
| Figures counting up | 1400 ms |

Leaving is always quicker than arriving.

## Homepage

### 1. Hero headline: the last word is retyped

The headline is complete from the first moment ("Enterprise-grade governance."). After a short
wait the last word is selected, deleted and typed again, and then it keeps changing through:
governance, security, compliance, accessibility, self-hosting, support, control, localisation.

**Opening, once:**

| Step | What happens | Starts at | Duration | Easing |
| --- | --- | --- | --- | --- |
| Wait | Plain headline, no caret | 0 ms | 700 ms | |
| Caret arrives | Caret fades in at the end of the word | 700 ms | 140 ms | linear |
| Flag pops | The logo flag on the caret scales from 0 to 1 | 700 ms | 420 ms | `back.out(2.4)` |
| Pause | | 1120 ms | 200 ms | |
| Word swap | The sequence below, with the same word | 1320 ms | about 2500 ms | |

**Word swap, repeats for every word:**

| Step | What happens | Starts at | Duration | Easing |
| --- | --- | --- | --- | --- |
| Select | Selection grows from the caret back to the start of the word; the caret moves with it | 0 ms | 320 ms | `power2.inOut` |
| Hold | Word stays selected | 320 ms | 200 ms | |
| Remove | Selection collapses onto the caret | 520 ms | 160 ms | `power2.in` |
| Line settles | The line moves to stay centred for the new word's width | 520 ms | 600 ms | `power3.inOut` |
| Flag pops | Flag scales from 0.45 to 1 | 680 ms | 500 ms | `back.out(3)` |
| Caret blinks | Two blinks: off for 180 ms, on for 180 ms, each switch a 70 ms fade | 860 ms | 720 ms | linear |
| Type | The new word appears one character at a time | 1640 ms | see below | |
| Idle | Caret starts its idle blink | 150 ms after the last character | | |
| Wait | The finished word stays | | 2300 ms | |

Typing rhythm:

- 62 ms per character on average, varying by up to 30 ms either way. The variation is seeded,
  so each word always types with the same rhythm.
- 45 ms extra after a space or a hyphen.
- 70 ms extra before the full stop.
- The highlight and the caret follow each character in 55 ms, `power3.out`.

A full swap takes about 2.5 s and the word then rests for 2.3 s, so a new word starts roughly
every 5 seconds.

**Idle caret blink (hero):** a 1210 ms loop. The caret fades out over 90 ms at 560 ms and fades
back in over 90 ms at 1100 ms.

All of these values are in one place: the `TIMING` object in `src/hero.js`.

### 2. Editor demo tabs

| Trigger | What happens | Duration | Easing |
| --- | --- | --- | --- |
| Click a tab (or arrow keys) | The white pill slides and resizes to the chosen tab | 450 ms | `power3.inOut` |
| Same click | The new panel fades in and moves up 14 px | 400 ms | `power3.out` |
| Hover a tab | Text colour | 200 ms | default `ease` |

The old panel is hidden at once; only the new one animates.

### 3. Capability list tooltips (Enterprise grade section)

| Trigger | What happens | Duration | Easing |
| --- | --- | --- | --- |
| Hover, keyboard focus, or tap | Tooltip fades in and moves 6 px towards the item | 220 ms | `power3.out` |
| Leave, blur, Escape, or tap elsewhere | Tooltip fades out, no movement | 140 ms | `power1.out` |
| Hover the item | Text turns cobalt | 150 ms | default `ease` |

The tooltip opens above the item, or below it when the sticky navigation would cover it.

### 4. "Fits your stack" framework chips

| Trigger | What happens | Duration | Easing |
| --- | --- | --- | --- |
| Hover a chip | Background lightens | 180 ms | default `ease` |
| Click a chip | Chip fills white; the file name changes at once | 180 ms | default `ease` |
| Same click | The code is typed line by line, one character per step | 11 ms per character, 500 ms at most per line | `steps(characters)` |
| Between lines | Pause | 50 ms | |

Every sample has the same number of lines, so the box never changes size.

### 5. Section headings: the highlighted phrase is typed on scroll

Used on every section heading on both pages.

- **Trigger:** the top of the phrase reaches 88% of the viewport height (12% above the bottom
  edge). Once.

| Step | What happens | Starts at | Duration | Easing |
| --- | --- | --- | --- | --- |
| Reset | The phrase is hidden and the caret jumps to its start | 0 ms | instant | |
| Flag pops | Flag scales from 0 to 1 | 0 ms | 400 ms | `back.out(2.4)` |
| Type | One character at a time; the caret follows each in 50 ms (`power3.out`) | 380 ms | 50 to 75 ms per character, 40 ms extra after a space | |
| Idle | Caret blinks | after the last character | 1200 ms loop | `steps(1)` |

**Idle caret blink (headings):** 600 ms on, 600 ms off, a hard switch with no fade.

### 6. Customer story figures count up

| Trigger | What happens | Duration | Easing |
| --- | --- | --- | --- |
| The figure's top reaches 90% of the viewport height, once | The number counts from 0 to its value ("260+ hours", "$40K", "90%") | 1400 ms | `power2.out` |

### 7. Closing headline: the selection sweeps across the last phrase

- **Trigger:** the top of the phrase reaches 85% of the viewport height. Once.

| Step | What happens | Starts at | Duration | Easing |
| --- | --- | --- | --- | --- |
| Flag pops | Flag scales from 0 to 1 at the start of the phrase | 0 ms | 400 ms | `back.out(2.4)` |
| Sweep | The selection and the caret travel across "editor-of-choice" together | 350 ms | 700 ms | `power2.inOut` |
| Idle | Caret blinks | 1050 ms | 1200 ms loop | `steps(1)` |

### 8. Hover and scroll states (CSS)

| Element | Change | Duration | Easing |
| --- | --- | --- | --- |
| Navigation bar | Shadow appears once the page has scrolled 8 px | 250 ms | `--ease` |
| Navigation tab | Background and text colour | 180 ms | default `ease` |
| Navigation tab chevron | Rotates 180° | 250 ms | `--ease` |
| Button | Background, border, text colour, shadow | 180 ms | default `ease` |
| Arrow in a button or link | Moves 3 px right | 250 ms | `--ease` |
| Text link | Colour | 180 ms | default `ease` |
| Customer logo | Opacity to 100% | 200 ms | default `ease` |
| Integration cell | Background and text colour | 200 ms | default `ease` |
| Integration cell logo | Moves up 3 px and scales to 1.08 | 300 ms | `--ease` |
| Plugin card, story card | Border colour | 200 ms | default `ease` |
| Plugin card, story card | Moves up 2 px, shadow `0 14px 32px -18px rgb(0 47 230 / 0.35)` | 250 ms | `--ease` |
| Plugin card icon | Scales to 1.12 and rotates −4° | 350 ms | `--ease` |
| Footer social icon | Opacity 180 ms; moves up 2 px | 250 ms | `--ease` |
| Footer link | Colour | 150 ms | default `ease` |

The card hover values match the Hover variants and Dev Mode notes of `[new] Plugin card` and
`[new] Story card` in Figma.

## Contact Sales page

### 1. Headline: the selection is dragged across "a real human"

- **Trigger:** page load, as soon as the fonts are ready.

| Step | What happens | Starts at | Duration | Easing |
| --- | --- | --- | --- | --- |
| Flag pops | Flag scales from 0 to 1 at the start of the phrase | 0 ms | 400 ms | `back.out(2.4)` |
| Sweep | The selection and the caret travel across the phrase; letters turn cobalt as it passes | 400 ms | 800 ms | `power2.inOut` |
| Idle | Caret blinks, 600 ms on and 600 ms off | 1200 ms | 1200 ms loop | `steps(1)` |

### 2. Form

| Trigger | What happens | Duration | Easing |
| --- | --- | --- | --- |
| Hover or focus a field | Border colour, focus ring, background | 180 ms | default `ease` |
| Submit with errors | The invalid fields jump 5 px left and spring back; focus goes to the first one | 500 ms | `elastic.out(1.2, 0.3)` |
| Valid submit: form leaves | Fades out and moves up 8 px | 200 ms | `power1.in` |
| Valid submit: confirmation arrives | Fades in and moves up 12 px, after the form has left | 400 ms | `power2.out` |
| Same moment | The check mark scales from 0.4 to 1 | 600 ms | `back.out(2.2)` |
| "Send another message" | The confirmation leaves and the form returns, with the same timings | 200 ms out, 400 ms in | as above |
| "Contact Sales" in the navigation, "Talk to sales" on a story | Smooth scroll to the top; after 250 ms a cobalt ring around the form grows from 0 to 10 px and fades from 35% to 0 | 900 ms | `power2.out` |

### 3. Reason cards ("Why enterprise teams choose TinyMCE")

| Trigger | What happens | Duration | Easing |
| --- | --- | --- | --- |
| Hover | Border and background colour | 200 ms | default `ease` |
| Hover | Moves up 2 px with the same shadow as the plugin cards | 250 ms | `--ease` |
| Hover | The icon's outline is drawn again from start to end | 700 ms | `power2.inOut` |

### 4. FAQ

| Trigger | What happens | Duration | Easing |
| --- | --- | --- | --- |
| Hover a question | Row background 200 ms, question colour 180 ms | | default `ease` |
| Click to open | The row grows to the answer's height | 400 ms | `power2.out` |
| Same click | The answer text fades in and moves down 6 px, 50 ms after the row starts | 350 ms | `power2.out` |
| Click to close | The row shrinks; the text is not faded | 300 ms | `power2.inOut` |
| Open or close | The plus turns into a minus (one bar rotates 90°) | 300 ms | `--ease` |

Several answers can be open at once.

### 5. Shared with the homepage

Section headings are typed on scroll (homepage, point 5), the customer story figures count up
(point 6), and navigation, buttons, links, story cards and the footer use the hover states in
point 8.

## Reduced motion

When the visitor has "reduce motion" switched on (`prefers-reduced-motion: reduce`):

- No typing, sweeping, counting, shaking or sliding. Every element is shown in its finished
  state.
- The hero word still changes, every 3000 ms, as a plain swap with no animation.
- Tabs, tooltips, the FAQ and the form confirmation switch at once.
- CSS transitions are cut to 0.01 ms and the caret does not blink.

## Touch screens

Hover states do not apply. The capability tooltips open on tap and close on a second tap or a
tap elsewhere. Everything triggered by scroll or click works the same.

## Where the values live

| What | File |
| --- | --- |
| Hero headline timings (`TIMING`) and the word list | `src/hero.js` |
| Demo tabs, tooltips, framework chips, closing headline | `src/home.js` |
| Typed section headings, counters, scroll triggers | `src/common.js` |
| Contact Sales headline, form, FAQ, reason cards | `src/contact.js` |
| Hover states and the `--ease` curve | `src/home.css`, `src/contact.css` |

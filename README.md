# TinyMCE hero prototypes

Three versions of the tiny.cloud homepage hero, built 1:1 from the Figma page
**3 Headings + Demo**, to judge the headline and its typed word swap in a real browser.

- **V1** — Your app. Our enterprise-ready **editing engine.**
- **V2** — You build the app. We bring **the editor.**
- **V3** — Your editor. Our engine. Enterprise-grade **governance. / security. / accessibility. / support. / self-hosting.** (the last word keeps rotating)

V2 and V3 swapped places on 25 Nov 2026: the rotating headline used to be V2. The frames on the Figma page "3 Headings + Demo" were renamed to match.

The nav, hero, demo and customer logos are real. Everything below the logos is a
placeholder: section heights and background colours match the design, content is blocked out.

## Homepage prototype (`/home.html`)

The whole homepage, built from the Figma frame **Home / Actual** (synced on 9 Dec 2026):
navigation, hero, editor demo, customer logos, capabilities, Why TinyMCE, integrations,
premium plugins, customer stories, closing call to action and footer. Open `/home.html`
(with `npm run dev`: `http://localhost:5173/home.html`).

Headline: **The rich text editor you ship in days. Enterprise-grade governance.** The last word
rotates through governance, security, compliance, accessibility, self-hosting, support, control
and localisation (the list from the "TinyMCE homepage, new messaging" canvas). Add
`?start=style3` (or any other start option below) to the address to try another way of playing it.

What you can click or hover:

| Where | What happens |
| --- | --- |
| Editor demo tabs | Click, or use the arrow keys, to switch the demo. The white pill slides to the tab. Newsletter is the designed one and its text is editable; Document Editor is a stand-in; Essentials and Help Desk are blocked out. |
| "Enterprise-grade capabilities" lists | Hover, focus or tap any item for a one-sentence explanation. Esc or a tap elsewhere closes it. |
| Section headings | The cobalt phrase is typed once when it scrolls into view. |
| "Fits your stack" card | The React, Angular, Vue, Svelte and Blazor chips switch the code sample. Every sample is four lines, so the box keeps its size. The chosen chip is filled in white (in Figma all chips look the same). |
| Other "Why TinyMCE" cards | Nothing: they are not links, so they do not react to the pointer. |
| Customer stories | The figures count up when they scroll into view. |
| Closing headline | The white selection sweeps across "editor-of-choice". |
| Cards, buttons, links, logos | Hover states. |

Everything is in the HTML and visible without JavaScript; the script only adds behaviour on top.
Links that have no destination yet stay on the page. The navigation menus are not built here.

| What | Where |
| --- | --- |
| Page content | `home.html` |
| Interactions, code samples for the framework chips | `src/home.js` |
| Layout and hover states | `src/home.css` (on top of `src/styles.css`) |
| Headline and rotating words | `VERSIONS.home` in `src/hero.js` |

The Angular, Vue, Svelte and Blazor code samples follow the TinyMCE 8 docs for each integration
(checked on 9 Dec 2026); only the React sample is drawn in Figma. The look of the tooltips is not
from Figma and needs a review. The customer quotes carry Figma's line breaks in `home.html`.

## Contact Sales prototype (`/contact-sales.html`)

Built from the Figma frame **V3: Contact Sales · light · form copy** (synced on 11 Dec 2026):
navigation, the intro with the form and the "Trusted by" logos, "Why enterprise teams choose TinyMCE", FAQ and footer. "Contact Sales", "Talk to us"
and "Talk to sales" on the homepage lead here; the logo leads back to the homepage.

Two things differ from the Figma frame:

- **Customer stories are added** between "Why enterprise teams choose TinyMCE" and the FAQ. It is
  the same section as on the homepage (same markup and styles, including the photo avatars and
  the quotes' line breaks), and its "Talk to sales" links scroll back to the form.
- **The FAQ sits on white instead of the light tint**, so the backgrounds keep alternating now
  that the stories are in between.

What you can click or hover:

| Where | What happens |
| --- | --- |
| Headline | The selection is dragged across "a real human" when the page opens. |
| Form | Fields have hover and focus states. Submitting checks the required fields and the email format, with the browser's own messages under each field. A valid submit shows a confirmation with the first name; "Send another message" brings the form back. **Nothing is sent anywhere.** |
| "Contact Sales" in the navigation, "Talk to sales" on the stories | Scroll to the form and put the cursor in the first field. |
| Reason cards | Hover lifts the card and redraws its icon. |
| Section headings | The last phrase is typed once when it scrolls into view. |
| Customer stories | The figures count up when they scroll into view. |
| FAQ | Click a question to open or close its answer. Several can be open at once. |

Everything is in the HTML and visible without JavaScript, including every FAQ answer.

| What | Where |
| --- | --- |
| Page content | `contact-sales.html` |
| Form, FAQ and hover behaviour | `src/contact.js` |
| Layout and states | `src/contact.css` (on top of `src/home.css` and `src/styles.css`) |
| Shared by both full pages: scaled frame, sticky navigation, typed headings, counters | `src/common.js` |

Not from Figma, so they need a review: the confirmation after submitting (its "Thanks, Jane."
and "Send another message" wording included), the error state and its colour, and the focus and
hover states of the fields.

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes the static site to `dist/` (both pages).

## Using the prototype

- The **V1 / V2 / V3** buttons on the right edge switch versions. They float over the page and never move the layout.
- **Start** picks one of six options for the headline: **Type**, **Style** and **Style 2** to **5** (see below). The choice is remembered in the browser.
- The round arrow plays the headline again from the start.
- Keyboard: `1`, `2`, `3` switch versions, `S` cycles through the start options, `R` plays again.
- The address ends in `#v1`, `#v2` or `#v3`, so a link opens on a specific version.

## Motion

The full animation instructions for the homepage and the Contact Sales page, with every trigger,
duration, delay and easing, are in [ANIMATIONS.md](ANIMATIONS.md). The notes below are about the
hero prototypes page.

Nothing is faded or slid in. The whole page, including every word of the headline, is visible from the first paint, and the headline is in the HTML itself, so it shows even if JavaScript fails. There is never an empty space where the phrase goes at load.

The motion is inside the headline's last phrase, built with [GSAP](https://gsap.com). In both options the phrase loads as ordinary dark headline text, and after a short pause:

**Type** (default)

1. **Select** — the caret, with the logo shape on top, appears at the end of the phrase and selects it.
2. **Remove** — the selection collapses.
3. **Blink** — the caret blinks twice.
4. **Type** — the same phrase is typed again, in cobalt on the pale highlight.

**Style**

1. **Select** — the caret appears at the start of the phrase and drags a selection across it.
2. The selection relaxes into the pale highlight. Nothing is typed.

Both end on the frame drawn in Figma. V3 then keeps rotating its last word (governance, security, accessibility, support, self-hosting) with the Type sequence: select → remove → blink → type, with a pause of a little over two seconds on each word.

**Style 2 to 5** — steadier takes on V3

With Type and Style the line stays centred, so every time the new word is a different length, "Enterprise-grade" jumps sideways, by up to 65 px. The other options reduce that in two ways, alone or together. They all open like Style, and they only differ on V3.

- **Hold the line still** (Style 2, 3, 5): the line is centred once and then stays put, so it sits a little off-centre on some words.
- **Make the words closer in width** (Style 4, 5): long words are set tighter with less padding inside the highlight, short words looser with more. The limits are 2% of letter-spacing either way and 10 to 34 px of left padding (18 px is normal). That brings the widest and narrowest highlight from 131 px apart to 57 px apart. Making them exactly equal would need about 60 px of padding on each side of the short words.

| Option | What it does | Biggest jump | Furthest off-centre |
| --- | --- | --- | --- |
| Type, Style | Always centred, words untouched | 65 px | 0 |
| Style 2 | Line never moves; centred for the first word | 0 | 59 px (always to the left) |
| Style 3 | Line never moves; centred between the shortest and longest word | 0 | 33 px (either way) |
| Style 4 | Always centred; words nudged towards the same width | 29 px | 0 |
| Style 5 | Words nudged towards the same width, and the line never moves | 0 | 15 px (either way) |

In Style 4 and 5 the first word is nudged too, so "governance." is set slightly tighter than in Figma.

### Where to change things

| What | Where |
| --- | --- |
| Headline copy, the rotating words, the paragraph | `VERSIONS` in `src/hero.js` |
| Speed of each step, pause between swaps | `TIMING` in `src/hero.js` |
| The Type sequence and the word swap | `retype()` and `replace()` in `src/hero.js` |
| The Style sequence | `restyle()` in `src/hero.js` |
| The options: how much the line may move, and the limits for nudging word widths | `STARTS` and `FIT` in `src/hero.js` |
| Colours, sizes, layout | `src/styles.css` |

## Notes

- Layout is a fixed 1440 px frame. Narrower windows scale the whole frame down; wider windows centre it and let the backgrounds run to the edges. There is no mobile layout yet.
- Type is Inter 3.19 (the `inter-ui` package), the same version the Figma file uses, so text widths match the design.
- With "reduce motion" switched on in the operating system, the headline loads finished and V3 changes words without the typing effect.
- The demo content is an image exported from Figma (`public/assets/demo-newsletter@2x.png`); the tabs above it are not interactive.
- Second logo row: Atlassian and Shopify were hidden in the Figma logo grid; Oasis LMS, MinuteMe and Catapult come from the testimonials further down the page, recoloured to match.

## Deploying to Vercel

Import the repository in Vercel. It detects Vite on its own: build command `npm run build`, output directory `dist`. No settings or environment variables are needed.

# Seba Agency design rules

Read this before you build or change any page. The home page (`index.html`) is the visual standard.
Everything below is implemented in `css/site.css`. See every component with real copy in
`_design/components.html` (open it through any local static server or in the repo, it is not published).
Copy-paste sources for the shared markup are in `_design/partials/` (`head.html`, `header.html`, `footer.html`).

## Principles

1. One focus per section. One headline, then at most three other text styles.
2. Even spacing. Only the spacing scale: `--space-section` above and below every section,
   `--space-block` between a section head and its content, `--space-item` between cards, `--sp-*` inside components.
   Never invent a margin in px.
3. No empty areas: no half empty rows, no empty lower halves. Give text a visual anchor (image, card, number).
4. Black and white base. Colour comes only from the images in `images/site/`. No flat coloured boxes, no coloured text,
   no CSS gradients that imitate images (the only gradients are dark scrims for legibility and the blob mask).
5. Inter only (self-hosted). Sentence case. No uppercase, no letter spacing on text, no monospace anywhere.
6. No en or em dashes in copy. Use commas, colons or full stops.
7. Phones: only the real cut outs in `images/phones/`. Never draw a phone in CSS.
8. Floating UI cards are white, rotated at most 3 degrees, and always carry the caption "Illustrative example".
9. Motion explains or gives feedback, one focal movement per scene, see "Motion" below.
   All of it is off under `prefers-reduced-motion`.
10. Every claim has a stated period or source. No invented numbers, quotes or claims.

## Tokens (`:root` in css/site.css)

- Colour: `--white --ink --grey-body --grey-label --hairline --surface --ink-hover --light-hover`, on dark
  `--on-dark-body --on-dark-strong --on-dark-muted --on-dark-line`, glass `--glass-fill --glass-line`,
  `--status` (green dot only), `--ring-coral --ring-cobalt --ring-lilac` (process ring only),
  `--fallback-*` (shown only while an image loads).
- Type: `--font --fs-display --fs-headline --fs-number --fs-title --fs-body --fs-label --fs-caption`,
  plus `--fs-quote --fs-stat --fs-statement --fs-faq --fs-prose --fs-figure` (figures inside cards and step rows).
- Spacing: `--sp-4 --sp-8 --sp-12 --sp-16 --sp-20 --sp-24 --sp-28 --sp-32 --sp-40 --sp-48 --sp-56 --sp-64 --sp-80 --sp-96`;
  fluid `--space-section --space-block --space-item --space-head`.
- Layout: `--gutter` (48 desktop, 24 mobile), `--max` (1824), `--measure` (68ch), `--header-h` (80, 68 under 961 px).
- Shape: `--radius-pill --radius-card --radius-ui --radius-sm --shadow-float` (shadow on floating UI cards only).
- Motion: curves `--ease` (entrances), `--ease-state` (hover, press), `--ease-spatial` (A to B); durations `--dur-instant` 100 ms,
  `--dur-fast` 180, `--dur-ui` 220, `--dur-base` 300, `--dur-slow` 500, `--dur-image` 750, `--dur-cinematic` 1200, `--dur-ambient` 20 s;
  `--stagger` 80 ms, `--reveal-y` 20 px.

## Motion

- Files: shared jobs in `js/site.js` (no library, safe on any page), homepage scenes in `js/motion.js` (one function per section, GSAP 3
  and ScrollTrigger, self-hosted in `js/vendor/`, loaded on `index.html` only), styles in section 9 of `css/site.css`.
- The markup and CSS always hold the finished state. Scripts only set start states, so nothing is hidden when a script fails.
  Text is never hidden: `data-reveal` blocks wait at half opacity below the window, `Seba.riseLines(el)` masks a headline only while it rises.
- Transform channels, so movements never overwrite each other: `rotate` rest pose, `translate` ambient drift and reveal, `scale` hover and
  press, `transform` entrance, pointer and scroll through custom properties. GSAP animates custom properties, never an element that uses
  `translate`, `rotate` or `scale` (it would turn them into fixed pixels).
- Looping elements carry `.float` or `.ambient`. They stop off screen and with the pause button in the logo strip (`data-motion-toggle`).
  Set such animations so that `animation-play-state` stays free (no `!important`, no more specific `animation` shorthand).
- Hover movement sits in `@media (hover: hover) and (pointer: fine)` and has a keyboard focus counterpart on real controls.
- Logo belt: `section.logos[data-belt]` with `.logos__label` (stands still on an opaque cover), `.logos__track` and `.logos__toggle`.
  45 px per second. Without JS and under reduced motion it is a plain wrapping list.
- Added parts: `text-link--arrow`, arrow on card titles (automatic), `to-top` in the footer, `fan__face` (the look of a fan card, moves on
  hover while `fan__card` carries the angle), `brief-lines` and `funnel__dot` (connectors), `play-icon`, `btn__label` (added by script).
- The reading progress line under the scrolled header uses the ring colours. It is the one gradient besides the ring.

## Type styles (one class each)

| Class | Use |
| --- | --- |
| `t-display` | Hero and big statements, one per page at most (hero or CTA band). 700, 56 to 168 px. |
| `t-headline` | The one headline of a section. 700, 40 to 80 px. |
| `t-number` | Big figures in stat rows and cards. 700, 64 to 120 px. |
| `t-title` | Card, row and step titles. 600, 28 to 40 px. |
| `t-quote` | Big quote on an image. 600, 32 to 56 px. |
| `t-body` | Running text, grey. Add `t-body--light` on dark and images. 18 to 24 px. |
| `t-label` | Small line above a headline, metric text. 500, 16 to 18 px. |
| `t-caption` | Notes, legal lines, captions. 14 px. |

The old names (`.display .headline .number .title .body .label .caption`) still work. Use the `t-` names on new pages.
Long text (legal, case study bodies) uses `.prose`, not these classes.

## Components (class names)

- Header: `site-header` (transparent over an image hero, white after scroll) or `site-header--solid` (white from the
  start, for pages without an image hero). Mobile menu `mobile-menu`. Footer: `site-footer`.
- Buttons: `btn btn--dark` (light backgrounds), `btn btn--light` (images, dark), `btn--icon`, `icon-btn`,
  `text-link`, `text-link--light`. Pills: `glass-pill` (+ `status-dot`), `glass-pill--sm` (chip on images), `tag`, `tag--outline`.
- Shells: `section` with `section--light`, `section--surface`, `section--dark`, `section--image` (+ `section__bg`).
  `blob blob--left` or `blob--right` as the first child of a light section, alternating. Head: `section-head`
  (`--center`, `--split`), content after it in `section__body`.
- Page heroes: `page-hero page-hero--image` (`page-hero__bg`, `__copy`, `__title`, `__sub`, `__actions`) and
  `page-hero page-hero--light` (text pages). Both clear the fixed header.
- Stats: `stats` (`--2`, `--4`, `--dark`) with `stat`, `number`, `stat__label`. Hairlines only, no boxes.
- Cards: `img-card` (`--lg`, `--sm`; `__bg`, `__top`, `__body`, `__number`, `__metric`, `__text`, `__link`) in
  `card-grid--feature` (big plus two), `card-grid--3`, `card-grid--2`. The whole card is one link (title link stretches).
- Quotes: `quote-card` (big, on image), `small-testimonial` (`--light` on white).
- Split: `split` / `split--flip` with `split__text` and `split__visual` (use `visual-panel` for the visual).
- FAQ: `faq-list` with `details` and `summary.faq-question`.
- CTA band: `cta-band` (`__bg`, `__inner`), keep `id="call-to-action"`.
- Prose: `prose` (h2, h3, p, ul, ol, `callout`; every table goes in `<div class="table-wrap" role="region" aria-label="..." tabindex="0">`, which scrolls sideways, shows a shadow hint and works with the keyboard; tables are never clipped), with `doc-layout` and `toc` for long documents.
  Extras for legal pages: `prose--compact` (many short labelled blocks such as the Impressum: small section headings, tight lines), a `<button>` inside `prose` looks like a link
  ("Open cookie settings"). Wording is never touched, `<section>` and `lang` wrappers of the text stay.
- Form card: `form-card` (`--dark`) around a third party form iframe.
- Hub list: `line-list line-list--links` (hairline rows, each row one `<a>` with a `<strong>` title, an optional `<span>` line and an arrow; legal and policies hubs).
- Short page (404): `<body class="stick-footer">` with a `page-hero--light` keeps the footer at the bottom of the window.
- Landing page parts: `when-open` / `when-closed` (two versions of one line, switched by `html.is-closed`), `open-only` (hidden when closed, leaves no gap),
  `sticky-cta` (pill fixed at the bottom, `has-sticky-cta` on the body keeps the footer clear), `site-footer--compact` (logo and legal links in one row).
- Facts: `facts` (dl of label and value pairs, `facts__tags`, `--dark`) for case study meta (duration, services).
- Case study parts: `page-hero--split` (+ `page-hero__grid`, `__visual`, `__logo`; light hero with copy left and a `media-panel` right,
  `media-panel--square`), `text-split` (`__head` headline left, `__body prose` right, rows separated by a hairline; `text-split--compact` for short lists: tighter rows, larger body), `step-rows`
  (`__item`, `__head`, `__num`, `__body`; `--dark` on dark or image sections), `line-list` (`--num`, `--dark`, `__num`), `stats--words`
  (stat row whose figures are words or short phrases), `chart` (+ `chart__axis`; SVG line on a dark section), `img-card--photo`
  (real photo behind a card), `img-card__top` (several chips), `img-card__numbers--row` (figures side by side), `section--flush-top`
  (a section directly after a light page hero, which already gives the space), a `glass-pill` status line as first child of `cta-band__inner`.
- Navigation aids: `back-link`, `crumbs` (`--light` variants on images and dark).
- Floating UI: `ui-card` (`--r` rotation, `float`), `ui-caption` (`ui-caption--ink` on light), `ad-chrome`.
- Utilities: `sr-only`, `on-dark`, `text-center`, `measure`, `mt-block`, `mt-item`, `stack`, `data-reveal`.

## Page recipes

- Home page: image hero, logo strip, proof numbers, problem (dark), services (splits), Creator Army (image),
  case study cards, process, founder (dark), FAQ, CTA band, footer. Sections alternate image, white, dark, white, image.
- Case study: `site-header--solid`, `page-hero--light page-hero--split` (back link, headline, lead, `facts`, client image in a
  `media-panel`), `text-split` rows for brand and overview on white, `step-rows--dark` for the process on an image section, optional
  `chart` on a dark section, `stats` row with the key results (each with its period) and notes, then `cta-band`. A `quote-card` only
  when a real, approved quote exists. (A `prose` body in a `doc-layout` is for long documents.)
- List page (case studies, policies): `page-hero--light`, then `section--flush-top` with `card-grid--feature` / `--3` of `img-card`s
  (or a plain link list in `prose` for policies), then `cta-band`.
- Landing page (/scale/, /creator-army/): `page-hero--image` with the offer and one button to the form, proof as
  `stats`, `split` rows for what is included, `faq-list`, `form-card` with the Tally iframe, `cta-band`.
  /creator-army/ as built: logo only header (`site-header` with a plain logo, no nav), `page-hero--image`, `stats--2` proof on white, `text-split` on dark,
  `step-rows` for what is included, `text-split` on an image section (promise), `text-split` rows on white (pricing, fit), `form-card--dark` on a dark
  section (`open-only`, Tally loads near it), `faq-list` in a `text-split`, `site-footer--compact`. Closed state: `html.is-closed` hides every `open-only`
  element and swaps `when-open` for `when-closed`.
- Text or legal page: `site-header--solid`, `page-hero--light`, `doc-layout` with `toc` and `prose`. Restyle only,
  never change the wording of legal text.
  As built: back link to the hub (`back-link page-hero__back`), `h1`, the page's own intro line as `page-hero__sub`, optional `btn btn--dark` for the PDF,
  then `section--flush-top` with `doc-layout` (`toc` built from the h2s, shown from 5 headings up) and `prose`. Short documents without `toc` use `prose` alone.
  Hub pages (legal, policies): `page-hero--light` plus `line-list--links`.

## Images (`images/site/`, `images/brand/`, `images/phones/`, `images/logos/clients/`)

- WebP only for photos and backgrounds. Backgrounds exist at 1536 and 768 px (`bg-group-03`, `bg-selfie-01`,
  `bg-violet-coral`) or 1280 and 640 px (`bg-green-grain`, `bg-solo-02`, `bg-vivid-waves`). Also: `blob-waves`,
  `case-man-bottle`, `founder-joshua`, `story-*` and creator tiles `tile-*` (405 x 720).
- Always set `width` and `height`. Add `srcset` and `sizes` for full bleed images. `loading="lazy" decoding="async"`
  below the fold. The first view image is eager with `fetchpriority="high"` and a preload in the head.
- Decorative images have `alt=""`. Meaningful images get a short, honest alt text.
- Large new images: export WebP, 1536 px wide at most, under about 200 KB. Do not add images from other domains.

## What not to do (the "AI look")

Rows of identical bordered boxes. Many text sizes side by side. Screenshots lined up as a visual. Sections with a lot
of type and no visual anchor. Empty lower halves. Monospace labels. Uppercase labels with letter spacing. Coloured
text, coloured buttons, gradient fills. Emoji. Decorative icons in circles. Fake logos, fake reviews, invented numbers.
Dashes in copy. A new text size or spacing value that is not in the scale.

## Before you publish a page

1. `grep -rnP "\xE2\x80[\x93\x94]" <file>` finds nothing (no en or em dashes). Also check the copy for double spaces and "Title Case".
2. Exactly one `h1`. Headings in order.
3. Look at the page at 360, 390, 768, 1024, 1440 and 1920 px wide. No horizontal scroll (`scrollWidth` equals width).
4. Every `img` has `alt`, `width` and `height`. Decorative images use `alt=""`.
5. Every Calendly link has `data-cta="true"`, `target="_blank"`, `rel="noopener noreferrer"` and says "opens in a new tab".
6. The `<head>` comes from `_design/partials/head.html`: it loads `js/consent.js` and `js/analytics.js`. Footer has the
   "Cookie settings" button. Header and footer come from the partials.
7. No third party request before consent (open the network tab on a fresh load: nothing from PostHog, Google, Microsoft,
   YouTube, Calendly, Tally). Embeds load after a click or after consent.
8. No Google Fonts, no CDN scripts or styles. Inter is self-hosted.
9. Open content decisions (`data-decision` attributes) are applied everywhere they occur, see CLAUDE.md.
10. Keyboard: Tab through the page, focus is always visible, the mobile menu opens and closes with Escape.
11. Reduced motion: with `prefers-reduced-motion` on, all content is visible and nothing moves.

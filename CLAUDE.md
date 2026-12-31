# Seba Agency website: project guide

The marketing site of Seba Agency UG (Munich), sebaagency.com. Static HTML, CSS and a little JavaScript.
No framework, no package manager, no build step.

**Read `DESIGN.md` before changing any page.** The home page is the visual standard.
`_design/components.html` shows every component, `_design/partials/` holds the copy-paste markup for the
`<head>`, header and footer.

## Hosting and deploy

- GitHub Pages, served from the repository root. `CNAME` holds `sebaagency.com`.
- GitHub builds the repo with Jekyll. `_config.yml` only excludes `CLAUDE.md`, `DESIGN.md`, `README.md` and `_design`
  so documentation is not published. Do not add front matter (`---`) to any page and do not add a theme.
- Never push to `main`, merge, or deploy without the owner's approval. Work on a branch and show the result first.

## File map

- `index.html`: home page (redesigned, approved).
- `css/site.css`: the design system (tokens, type styles, components, homepage sections). All redesigned pages use only this.
- `js/site.js`: header state on scroll, mobile menu, scroll reveal, founder video dialog, buttons, logo belt, pause button. Safe on any page.
- `js/motion.js`: homepage scenes, needs `js/vendor/gsap-3.15.1.min.js` and `js/vendor/gsap-scrolltrigger-3.15.1.min.js` (self-hosted). Rules in `DESIGN.md`, "Motion".
- `js/consent.js`: cookie banner and gate for all trackers (see below). Its styles are self-contained on purpose.
- `js/analytics.js`: click and event tracking hooks (only active after consent).
- Legacy, still used by pages not yet migrated: `css/custom.css` (Tailwind based pages), `css/scale.css`,
  `js/main.js`, `js/scale.js`, `js/creator-army.js`, `css/vendor/`, `js/vendor/`.
  Pages: `case-studies.html`, `case-studies/*.html`, `scale/`, `creator-army/`, `bot/`, `legal.html`, `legal/`,
  `policies.html`, `policies/`, `404.html`. When a page is migrated it loads `css/site.css` only.
- `images/site/`, `images/brand/`, `images/phones/`, `images/logos/clients/`: images of the new design (WebP).
- `fonts/`: self-hosted Inter (and the fonts of the legacy pages).
- `_design/`: review and copy-paste material, not published.

## Tracking and consent (strict)

- `js/consent.js` is the only place that may load trackers. PostHog, Google Tag Manager (which carries the Meta
  Pixel) and Microsoft Clarity start only after the visitor clicks "Accept". The choice is stored in localStorage
  under `seba-consent-v2`. Anything with `[data-consent-settings]` (the footer "Cookie settings" button) reopens the banner.
- Never add a tracker, pixel, chat widget, third party font, CDN script or embed outside `js/consent.js`.
  Embeds (YouTube, Calendly, Tally) load only on click or after consent. No Google Fonts.
- Do not change the banner wording, buttons or storage logic without the owner's approval. Accept and reject must stay equally easy.
- Analytics hooks (`js/analytics.js`, only after consent). Keep these when you move markup:
  `data-cta="true"` on every booking link (`cta_clicked`), `.faq-question` on FAQ summaries (`faq_expanded`),
  `id="call-to-action"` on the final CTA section (`cta_section_viewed`), `#yt-founder .yt-load` on the founder video
  button (`video_played`), links to `#` anchors, `/` or `case-studies` (`nav_link_clicked`), social links (`social_link_clicked`).
- Every Calendly link: `https://calendly.com/joshua-sebaagency/30min`, new tab, `rel="noopener noreferrer"`, `data-cta="true"`.

## Open content decisions

Elements with a `data-decision` attribute carry copy that was an open owner decision. The attributes stay in place
in case the owner revisits a decision.

Decided (applied site wide except `scale/` and `bot/`):
- `mm-yoy`: Men Mansion revenue year over year is **+546 %**, period **October 2025 to October 2026** (format "+546 %" with a plain space).
- `call-length`: the call is **30 minutes**.
- `brand-count`: **"Trusted by 30+ brands"**.
- `scale/` was deliberately not updated: the owner is reworking it. It still carries the old values until then.

Still open: `guarantee` (FAQ answer vs the guarantee on /scale/), `sendmonee-valuation`, `illustrative` (the "Illustrative example"
captions), and `data-todo` (the placeholder for the founder portrait, higher resolution photo needed).
Note: the Men Mansion growth chart (May 2025 to July 2026) and "+17.2 % average monthly growth (over 14 months)" are separate
metrics with their own period and are not covered by the `mm-yoy` decision.
When a decision is made, apply it **site wide**: `grep -rn 'data-decision="<name>"'` (and the same wording without
the attribute, for example in `scale/`, `creator-army/`, case studies) and change every occurrence in one commit.
Do not decide the open ones yourself.

## Rules for content

- Legal pages (`legal/`, `legal.html`, `policies/`, `policies.html`): restyle only. Never change their wording,
  numbers or structure of the text. Do not remove sections.
- No invented numbers, quotes, logos, reviews or claims. Every figure names its period. Client revenue is never published.
- English copy, sentence case headings, no en or em dashes.
- Booking, company and legal lines (footer text, Impressum details) change in all pages at once or not at all.

## Working rules

- Build new pages from the components in `css/site.css`. Add a new component or token there, document it in
  `DESIGN.md` and show it in `_design/components.html`, instead of writing page specific CSS.
- Check pages without a server by serving files through any static server or a headless browser; compare at
  360, 390, 768, 1024, 1440 and 1920 px and with reduced motion.
- Keep commits small and described. Do not commit secrets or `.env` files.

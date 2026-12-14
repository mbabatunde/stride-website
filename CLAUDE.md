# Striding website: notes for agents

Marketing site for Striding, an iPhone walking app. Static, prerendered React. Live at https://strideios.vercel.app.

## Commands

- `npm run dev`: local dev server
- `npm run build`: type-check, build, prerender to `dist/` (must pass before any change is done)
- `npm run typecheck`: TypeScript only
- `npm run images`: regenerate `public/images` from `assets-src/` (needs the source PNGs), including the `*-shape.json` outlines the 3D viewer extrudes

## Layout

- `src/sections/`: one file per page section (header, hero, features, tour, badges, faq, cta)
- `src/components/`: shared pieces. `phone-screen.tsx` (screenshots and `ScreenStack`), `interactive-phone.tsx` (hero), `badge-3d.tsx` (three.js, lazy-loaded), `footsteps.tsx`
- `src/lib/theme.ts`: light/dark theme (light by default, saved choice applied by the inline script in `index.html`)
- `src/index.css`: design tokens and all custom CSS
- `src/pages/privacy.tsx`: the privacy policy at `/privacy` (`App` picks the page with `pageFor`). Header and footer section links get a `/` prefix off the home page
- `scripts/prerender.mjs`: renders `index.html` and `privacy.html` (served at `/privacy` by `cleanUrls` in `vercel.json`) and inlines the stylesheet. Update `privacyUpdated` when the policy changes

## Rules that must hold

- **Lighthouse ~100 on mobile.** No new render-blocking resources; heavy code (three.js) stays behind a dynamic `import()`. Animate only `opacity` and transforms. Images need `width`/`height`, AVIF/WebP and `srcset`.
- **Accessibility (WCAG 2.2 AA).** 44px touch targets, visible focus, text contrast 4.5:1 in both themes, labels on every control. Looping motion over 5s needs a pause control; everything respects `prefers-reduced-motion`.
- **Both themes.** Any new colour comes from the CSS variables in `index.css`; screenshots use `ScreenPicture`, which switches with the site theme.
- **Prerender-safe.** Components must render the same HTML on the server and the client (no `window` during render).
- **Apple guidelines.** Use the official App Store badge unmodified (black, never animated or rotated, at least 40px tall, quarter-height clear space), one badge per screen-sized section, keep the trademark notice in the footer, and never draw an iPhone around screenshots.
- **One typeface:** Inter. No second display font.
- **Gloss stays subtle.** Use the `gloss` (accent fills), `gloss-soft` (neutral controls) and `gloss-card` (cards) utilities in `index.css` rather than new highlights, and never on the App Store badge.
- Copy is plain and short. No em dashes in UI text.
- **Keep backgrounds quiet.** Product shots and the final call to action sit on `.app-panel` (a flat card with the app's dotted paper texture). No decorative art behind them and no page-wide rules or frame lines. Section labels use `.eyebrow`. The footer has no edge: `.footer-fade` blends the page into a soft tint, Stripe-style, with columns of links (`footerColumns` in `cta.tsx`).

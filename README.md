# Stride website

Marketing site for **Stride**, the iPhone walking app. Designed and built by [Mark Babatunde](https://markbabatunde.com).

React 19, Vite, Tailwind CSS 4, Radix UI with shadcn/ui components, and a small React Three Fiber scene in the hero.
The page is prerendered to static HTML at build time and then hydrated.

## Commands

```sh
npm install
npm run dev        # local dev server
npm run build      # type-check, build, and prerender to dist/
npm run preview    # serve dist/ locally
npm run images     # regenerate public/images from assets-src/
```

`dist/` is a static site: deploy it to any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages).

## Settings (`.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_APP_STORE_ID` | The numeric Apple ID from App Store Connect. The App Store badges and "Get the app" button link to `https://apps.apple.com/app/id<ID>`, and the Smart App Banner is turned on. While it's empty, the links open an App Store search for "Stride". |
| `VITE_SITE_URL` | The public URL, used for the canonical link and social previews. |

## Assets

- `assets-src/screens/`: real screenshots from the iOS Simulator (iPhone 18 Pro Max, light and dark). Replace them and run `npm run images`.
- `assets-src/stickers/`: badge and sticker art from the app's iMessage extension.
- `public/images/app-store-badge.svg`: Apple's official badge, downloaded from the [App Store marketing guidelines](https://developer.apple.com/app-store/marketing/guidelines/).

## App Store guidelines followed

- Apple's black "Download on the App Store" badge, unmodified and never animated or rotated.
- At least 40px tall, with clear space of a quarter of its height on every side.
- One badge per screen-sized section (the hero and the final call to action). Other App Store links are plain text.
- Apple trademark notice in the footer.
- Screenshots appear as plain rounded screens with no hand-drawn iPhone around them. To show them in a device, use Apple's
  official [product bezels](https://developer.apple.com/design/resources/#product-bezels) unmodified: no tilting,
  animation, or graphics over the device. The 3D animation is abstract and never shows a device.

## Accessibility and performance

- WCAG 2.2 AA color contrast in light and dark, visible focus rings, a skip link, labeled landmarks, and 44px touch targets.
- `prefers-reduced-motion` turns off every animation, and the 3D scene isn't loaded at all.
- The 3D scene loads only on screens 768px or wider, after the page has finished loading, and stops rendering when it's
  off screen or the tab is hidden.
- Self-hosted variable fonts with metric-matched fallbacks (no layout shift); AVIF/WebP images in two sizes each.
- Tested in Chromium, WebKit (Safari), and Firefox at desktop and phone widths.

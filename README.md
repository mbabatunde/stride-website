# Striding website

The marketing website for **Striding**, a walking app for iPhone.

**Live site:** [strideios.vercel.app](https://strideios.vercel.app)

Designed and built by **[Mark Babatunde](https://markbabatunde.com)** ([GitHub](https://github.com/mbabatunde)).

## The app: Striding

Striding turns a daily walk into a streak worth keeping. It runs on iPhone and iPad (iOS 27 or later).

- **Daily streaks.** Any recorded walk keeps your streak alive, and an optional streak saver sends one evening reminder on days you haven't walked yet.
- **Every walk, mapped.** Route, distance, moving time, splits, and cadence, with zones from a stroll to a power walk.
- **Routes near you.** Trails, parks, and greenways nearby, filtered by length, with walking directions to the start.
- **A goal that fits you.** A daily goal from half a mile to ten miles; the path on the Today screen fills as you walk.
- **Challenges and badges.** Eight challenges, each with its own badge, plus 20 iMessage stickers.
- **Planned walks.** Schedule a walk and get a reminder with a Start walk button in the notification.
- **Private by design.** Walks stay on your iPhone. No account and no sign-up.

## The website

A single, fast page that shows the app working rather than just describing it.

- **Try the app in the hero.** The phone screenshot is interactive: tap its tab bar to switch screens, or start a walk to see a live timer, steps, and distance. Shoe prints walk up the page behind it.
- **A tour of the four tabs.** One phone stays in place while its screen crossfades between Today, Progress, Routes, and Profile. On phones, swipe the screen to change tabs.
- **Badges in 3D.** Tap any badge or sticker to open it as a solid, glossy 3D object with a rounded metal edge and studio reflections. It turns slowly on its own; drag or flick it to spin it.
- **Feature cards you can use.** Log a walk to grow the streak, drag a slider to find your cadence zone or set a goal, filter example routes, answer a walk reminder, and press and hold the app icon for quick actions.
- **Light and dark mode.** Light by default, with a switch in the header. Every app screenshot on the page changes with it.

### Built with

React 19, Vite, Tailwind CSS 4, Radix UI with shadcn/ui components, and React Three Fiber for the 3D badge viewer. The page is prerendered to static HTML at build time and then hydrated, and it's hosted on Vercel.

### Performance and accessibility

- **Lighthouse on the live site:** 99 / 100 / 100 / 100 on mobile (Performance, Accessibility, Best Practices, SEO) and 100 across the board on desktop, with no layout shift.
- Prerendered HTML with the stylesheet inlined, so first paint needs no extra requests. three.js loads only when a badge is opened.
- AVIF and WebP screenshots in three sizes; the hero image is preloaded in whichever theme the visitor chose.
- One self-hosted variable font (Inter) with a metric-matched fallback.
- WCAG 2.2 AA contrast in both themes, visible focus, a skip link, labelled controls, and 44px touch targets.
- `prefers-reduced-motion` turns off every animation, and the looping footsteps have a Pause button (WCAG 2.2.2).
- Built with [Chrome's Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) in mind: native `<dialog>`, `@starting-style`, compositor-only animations, and responsive images.

## Getting started

```sh
npm install
npm run dev        # local dev server
npm run build      # type-check, build, and prerender to dist/
npm run preview    # serve dist/ locally
npm run images     # regenerate public/images (and the 3D badge outlines) from assets-src/
```

`dist/` is a static site. It's deployed to Vercel (see `vercel.json`), but any static host works.

### Settings (`.env`)

| Variable            | Purpose                                                                                                                                                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_APP_STORE_ID` | The numeric Apple ID from App Store Connect. The App Store badges and "Get the app" button link to `https://apps.apple.com/app/id<ID>`, and the Smart App Banner turns on. While it's empty, the links open an App Store search for "Striding". |
| `VITE_SITE_URL`     | The public URL, used for the canonical link and social previews.                                                                                                                                                                              |

### Project layout

```
src/
  sections/      one file per page section (hero, features, tour, badges, faq, cta)
  components/    shared pieces: interactive phone, screen stack, 3D badge viewer, footsteps, theme toggle
  lib/theme.ts   light/dark theme
  index.css      design tokens and custom CSS
scripts/         prerender and image optimisation
assets-src/      source screenshots and sticker art
public/          fonts, generated images, icons
```

## Agentic workflows

This repo uses AI agents in GitHub Actions, powered by [Claude Code](https://github.com/anthropics/claude-code-action). Each one reads [`CLAUDE.md`](CLAUDE.md), which holds the project's rules (performance budget, accessibility, both themes, prerender safety, and Apple's App Store guidelines).

| Workflow                                                         | When it runs                                        | What it does                                                                                                                                                             |
| ---------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Claude (on request)](.github/workflows/claude.yml)              | A comment, review, or issue that mentions `@claude` | Answers questions about the code, or makes the requested change on a branch and opens a pull request. Only people with write access can trigger it.                      |
| [Claude PR review](.github/workflows/claude-pr-review.yml)       | Every pull request                                  | Reviews the change for bugs, performance, accessibility, and App Store guideline problems, with inline comments and a short summary.                                     |
| [Claude issue triage](.github/workflows/claude-issue-triage.yml) | Every new issue                                     | Adds labels (bug, accessibility, performance, design, mobile, and so on) and asks for missing details on bug reports.                                                    |
| [Claude weekly audit](.github/workflows/claude-weekly-audit.yml) | Mondays, or on demand                               | Builds the site, checks dependencies and security advisories, checks the live page, and makes sure the docs match the code. Files one issue if anything needs attention. |
| [CI](.github/workflows/ci.yml)                                   | Every push and pull request                         | Type-checks and builds the site, including the prerender. No AI involved.                                                                                                |

**To turn the agents on**, add one of these as a repository secret (Settings > Secrets and variables > Actions):

- `ANTHROPIC_API_KEY`: an API key from the [Claude Console](https://console.anthropic.com), or
- `CLAUDE_CODE_OAUTH_TOKEN`: from a Claude subscription. Run `/install-github-app` in Claude Code, which also installs the Claude GitHub app.

Until a secret is added, the agent workflows skip themselves instead of failing.

## App Store guidelines followed

- Apple's black "Download on the App Store" badge, unmodified and never animated or rotated.
- At least 40px tall, with clear space of a quarter of its height on every side.
- One badge per screen-sized section (the hero and the final call to action). Other App Store links are plain text.
- Apple trademark notice in the footer.
- Screenshots appear as plain rounded screens with no drawn iPhone around them. To show them in a device, use Apple's official [product bezels](https://developer.apple.com/design/resources/#product-bezels) unmodified.

## Credits

Striding and this website are designed and built by **Mark Babatunde**. See [markbabatunde.com](https://markbabatunde.com) and [github.com/mbabatunde](https://github.com/mbabatunde).

Apple, the Apple logo, iPhone, iPad, iMessage, and App Store are trademarks of Apple Inc., registered in the U.S. and other countries and regions.

## License

[MIT](LICENSE) © 2026 Mark Babatunde

<div align="center">

<h1>Sixur · سیخوڕ</h1>

<p><strong>A Kurdish pass-and-play social deduction game. Built offline-first with frosted-glass craftsmanship.</strong></p>

<p>
  <a href="https://spy-game-delta.vercel.app/">
    <img src="https://img.shields.io/badge/PLAY_LIVE-spy--game--delta.vercel.app-dfc9a8?style=for-the-badge&labelColor=100d0b" alt="Play Sixur Live" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/PWA-Offline--First-28211b?style=flat-square&logoColor=dfc9a8" alt="Offline-First PWA" />
  <img src="https://img.shields.io/badge/Words-1%2C497_Curated-28211b?style=flat-square" alt="1,497 Curated Words" />
  <img src="https://img.shields.io/badge/Language-Kurdish_%26_English-28211b?style=flat-square" alt="Kurdish and English" />
  <img src="https://img.shields.io/badge/Themes-4_Glass_Materials-28211b?style=flat-square" alt="4 Glass Themes" />
  <img src="https://img.shields.io/badge/Privacy-Zero_Tracking-28211b?style=flat-square" alt="Zero Tracking" />
</p>

<br />

<img src="docs/screenshots/hero.webp" alt="Sixur app running on Warm Obsidian theme showing Spy reveal, Lobby, and Secret Word reveal" width="100%" />

<br />
<br />

<sub>
  <a href="https://spy-game-delta.vercel.app/">Live App</a> ·
  <a href="#preview">Screenshots</a> ·
  <a href="#how-to-play">How to Play</a> ·
  <a href="#word-packs">Word Packs</a> ·
  <a href="#development">Development</a> ·
  <a href="https://github.com/abdulhadikamaran/Spy-Game/issues">Issues</a>
</sub>

</div>

<br />

---

## Overview

**Sixur** (سیخوڕ) is a single-device, pass-and-play *Spyfall*-style game crafted for Sorani Kurdish gatherings, cafes, and family nights.

No accounts. No servers. No internet required once opened. Add players, pass one phone around, protect every role reveal behind automatic privacy locking, and catch the spy before they piece together the secret word.

---

## Preview

Every screenshot below is real footage captured directly from the production build (`390×844`, `@2x`).

### A Full Round

<table>
  <tr>
    <td align="center" width="25%">
      <img src="docs/screenshots/handover.webp" alt="Handover screen passing the phone to a player" width="100%" />
      <br />
      <sub><strong>01 · Handover</strong><br />Private pass screen with progress</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/reveal-word.webp" alt="Civilian secret word reveal screen" width="100%" />
      <br />
      <sub><strong>02 · Civilian Role</strong><br />Sealed secret word card</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/discussion.webp" alt="Discussion screen showing starter and spy guess action" width="100%" />
      <br />
      <sub><strong>03 · Discussion</strong><br />Starter prompt &amp; live debate</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/result.webp" alt="Result screen revealing the spy and secret word" width="100%" />
      <br />
      <sub><strong>04 · Verdict</strong><br />Role &amp; word reveal + replay</sub>
    </td>
  </tr>
</table>

### Spy Card, Themes & Settings

<table>
  <tr>
    <td align="center" width="33.3%">
      <img src="docs/screenshots/reveal-spy.webp" alt="Spy role reveal screen" width="100%" />
      <br />
      <sub><strong>Spy Role</strong><br />Clean, unmistakable alert card</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="docs/screenshots/settings.webp" alt="Settings sheet with four glass themes and rules" width="100%" />
      <br />
      <sub><strong>Settings Sheet</strong><br />Themes, effects, motion &amp; rules</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="docs/screenshots/lobby-silver.webp" alt="Lobby screen using the Silver Frost theme" width="100%" />
      <br />
      <sub><strong>Silver Frost</strong><br />Alternative glass material</sub>
    </td>
  </tr>
</table>

---

## Highlights

| Feature | Detail |
| --- | --- |
| **Offline-First PWA** | Hand-rolled Service Worker with fingerprinted caching, install guide (iOS & Android), and in-app update controls. |
| **Role Privacy Lock** | Automatically conceals the active role card on tab switch, app backgrounding, window blur, or page exit. |
| **4 Glass Themes** | **Warm Obsidian** *(default)*, **Current Frost**, **AMOLED Smoke**, and **Silver Frost** — plus reduced-effects and reduced-motion modes. |
| **Fast Lobby Flow** | Instant single-tap add from recent players, dedicated **Edit / Clear** mode, and case-insensitive duplicate protection. |
| **Multi-Spy Scaling** | Automatically scales allowed spies (1–3) to player count, with non-repeating word history that resets cleanly when a pack finishes. |
| **Optional Final Guess** | Toggleable rule giving the spy team one shared last-chance guess before revealing roles. |
| **Custom Word Mode** | Play entirely with your own words right inside the category sheet, saved locally on device. |
| **Privacy by Design** | 100% client-side. No analytics, no ads, no external CDNs, no cookies, strict CSP headers. |

---

## How to Play

1. **Gather** — Add at least 3 players in the lobby, pick one or more categories (or add custom words), and choose 1–3 spies.
2. **Pass the phone** — Each player takes the device privately, taps to reveal their role, and hides it before passing to the next person.
   - **Civilians** receive the secret word.
   - **Sixur (Spy)** sees only that they are the spy.
3. **Interrogate** — The chosen starter begins asking questions. Expose the spy without giving away the word.
4. **Reveal** — When the group is ready, confirm to reveal the spy and the word (or let the spy take one final guess if enabled).

---

## Word Packs

**1,497 curated words** across **10 categories**, including Kurdish culture, street slang, local dishes, and bilingual English/Kurdish decks.

| Category | Words | Format |
| --- | :---: | :---: |
| گشتی (General) | 793 | Kurdish |
| فیلم (Movies) | 116 | Kurdish + English |
| ناوی یاری (Games) | 97 | Kurdish + English |
| ناوی خواردن (Meals) | 81 | Kurdish |
| تۆپی پێ (Football) | 80 | Kurdish |
| کلاش ڕۆیاڵ (Clash Royale) | 73 | Kurdish + English |
| پیشە (Jobs) | 70 | Kurdish |
| سەیارە (Cars) | 70 | Kurdish |
| ئاژەڵ (Animals) | 63 | Kurdish |
| ناوداران (Famous People) | 54 | Kurdish + English |

---

## Tech Stack

- **UI:** [React 19](https://react.dev/) · [TypeScript](https://www.typescriptlang.org/) (`strict: true`)
- **State:** [Zustand 5](https://github.com/pmndrs/zustand) with validated `localStorage` persistence
- **Motion:** [Framer Motion 12](https://www.framer.com/motion/) with system & in-app reduced-motion support
- **Styling:** Layered custom CSS with frosted-glass themes, CSS custom properties, and self-hosted **Vazirmatn** RTL typography
- **Build & PWA:** [Vite 7](https://vitejs.dev/) with custom fingerprinted offline bundle plugin and `public/sw.js`
- **Production Bundle:** ~0.85 MB total (`dist/`), including WebP artwork and local fonts

---

## Development

```bash
git clone https://github.com/abdulhadikamaran/Spy-Game.git
cd Spy-Game
npm install
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local Vite dev server (`http://localhost:5173`) |
| `npm test` | Run Node unit test suite (23 tests) |
| `npx tsc --noEmit` | Run strict TypeScript typecheck |
| `npm run build` | Build production bundle & fingerprinted `dist/sw.js` |
| `npm run preview` | Preview the production build locally |
| `npm run optimize:art` | Re-generate WebP artwork from `art-src/*.png` |
| `npm run icons` | Re-generate PWA icons from `art-src/sixur-spy.png` |

---

## License

Open-source and available for personal and educational use.

<div align="center">
  <br />
  <sub>Crafted for Kurdish gatherings · <a href="https://spy-game-delta.vercel.app/">Play Sixur</a></sub>
</div>

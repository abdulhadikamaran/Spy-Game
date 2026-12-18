# Sixur — sculptural black interface

## Current direction

The user selected Opal's official app screenshots as the visual reference: https://brandkit.opalapp.com/. The implementation interprets the visual treatment with original Sixur artwork, pure black, high-contrast white typography, restrained lilac and mint controls, and softly rounded charcoal surfaces. No Opal logos, screenshots, gems, or font files are used in the app.

The setup remains one screen: player names, category, spy count, and Start. Category changes and custom words use a sheet. The welcome screen, setup wizard, countdown, and pause controls are removed. The discussion screen names a randomly selected starting player alongside the reveal action. This player is chosen once per round, independently of their role. Final reveal asks for confirmation before showing the spies and word. No account or backend is required.

Usability additions: up to three missing recent players can be added directly from the lobby. Name entry keeps focus after tapping Add or pressing Enter, rejects duplicates, and player removal is immediate with no removal notification or undo popup. Handover explicitly names the recipient and shows progress. Private role screens return to the same player's handover on backgrounding, window blur or page exit. Home asks before leaving an active round; results offer immediate replay or a return to edit players/topics. Topic rows remain fully tappable with visible checkmarks; Done shows the selected count. A short discussion hint can be dismissed permanently.

The optional final spy guess is disabled by default in Settings. When enabled, it is captured for the next round. The spies share one guess, and the confirmation dialog explains that submitting ends the round and reveals roles/word. Matching accepts either language for bilingual words, ignoring case, punctuation, spacing and common Kurdish/Arabic glyph variants. Results show the guess and outcome; replay clears the guess. This is a local party-game rule, with no player authentication.

## Implementation

The permanent Settings sheet replaces the temporary Styles switch. Warm Obsidian is the default, alongside Current Frost, AMOLED Smoke and Silver Frost. Theme, full/reduced effects and system/reduced motion are saved separately from game settings in `sixur-preferences-v1`. Saved player names can be added to the lobby, removed individually or cleared, with undo while the sheet stays open. Help is available from Settings. Variants live in `src/design-variants.css`, with Settings in `src/components/ui/SettingsSheet.tsx` and its visual styles in `src/settings.css`. The selected theme applies to every game screen.

`src/frosted-glass.css` adds translucent dark surfaces, restrained background lighting, fine edge highlights and blurred sheets. The layout and base `design.css` stay intact. The temporary pre-trial backup was removed at the user's request; the current app is retained.

Performance: the three served images are 720px WebP variants generated with `npm run optimize:art` (Sharp is a development dependency only). Their combined payload falls from 5,472,318 bytes to 166,160 bytes (97% reduction). Original PNG artwork is preserved but no longer requested or precached. The hero is preloaded, images decode asynchronously, duplicate CSS loading is removed, and scrolling player chips no longer use backdrop blur. Reduced effects disables panel and modal backdrop blur; reduced motion disables phase/art entrances, player layout animation and CSS animation while retaining the device accessibility preference. The Vite build inserts hashed JS/CSS into the offline precache and fingerprints the worker template, bundles and WebP artwork for cache updates.

- src/design.css: complete current visual system; replaces the previous accumulated styles.
- src/components/lobby/Lobby.tsx: one-screen setup and optional help.
- src/components/lobby/LobbyPlayers.tsx: compact names without initial badges; larger groups scroll within the player list, keeping setup controls visible.
- src/components/lobby/LobbySettings.tsx: selected topic names and spy controls.
- src/components/lobby/CategoryModal.tsx: category and custom-word sheet, including one-click select all.
- src/components/ui/CustomIcon.tsx: original custom SVG icons.
- src/components/ui/Design.tsx: shared navigation, artwork and actions.
- src/components/game/: private handover, role reveal, untimed discussion, results.
- src/components/ui/RevealConfirmation.tsx: final-reveal confirmation with cancel, Escape, focus restoration and keyboard focus containment.

Vazirmatn is bundled locally with its OFL license. Reduced motion is respected. The original word packs, spy selection, and saved preferences are retained. Timer settings are no longer part of the settings type or newly persisted settings.

## Original sculpture

Final asset: public/art/spy-monument.png
Original retained: public/art/sixur-spy.png

The built-in image-generation tool edited the original spy image into a sculpture on a basalt plinth. The original file is retained. The generated source also remains in the Codex generated-images folder.

Exact prompt:

> Edit target: the supplied original Sixur spy illustration. Preserve the exact character identity, fedora, eyes, silhouette, red scarf and high-quality tactile finish. Re-stage this same bust as an art-directed collectible sculpture standing on a low irregular black basalt stone plinth. This is original hero art for a premium black mobile app: a central sculpture with the care and lighting of a museum object, clean and unmistakable at phone size. The sculpture should occupy the upper 70 percent, the low pedestal the lower 20 percent. Front three-quarter view, centered balanced composition, entire hat and entire plinth visible with padding. Dark charcoal stone with subtle believable texture and precise soft contact shadows. Sophisticated cool silver rim lighting from upper left, restrained warm red reflection from the scarf, tiny crisp highlights on bevelled edges; no colored fog. Keep the original materials realistic and matte. Purely visual, no text, no letters, no UI, no logos, no extra symbols, no extra objects, no crystals or jewellery. Isolated sculpture plus pedestal on a genuine transparent background; preserve transparency and do not paint a backdrop or floor. This must read as a single cohesive three-dimensional artwork, not a collage.

Other original assets retained in public/art are the secret envelope and round kit. The envelope is used for the civilian's word reveal; the round kit is retained as an editable design asset.

## Validation

App installation update: Warm Obsidian is the default for fresh/invalid preferences; valid saved theme choices remain unchanged. App icons now use the original Sixur spy artwork on an opaque warm background, with separate 192px, 512px, Android maskable 512px, Apple 180px and favicon 32px assets. Generate them with `npm run icons`; the old oversized icons were removed. HTML, manifest and offline cache reference the new files. Icon and manifest bytes participate in the build cache fingerprint.

The first mobile lobby visit offers a dismissible installation sheet after 1.5 seconds, deferring while Settings/help are open. The guide is marked seen when opened and can always be reopened from Settings. Android uses the captured browser install event when available and otherwise shows menu instructions. iPhone/iPad shows Safari Share, Add to Home Screen and optional Open as Web App guidance. Installed standalone sessions hide the guide and Settings install action. App-level listeners retain install availability across game phases. Native prompt acceptance, cancellation, failure and appinstalled events are handled without reusing consumed prompts.

Installation validation: 13 automated tests and TypeScript/build checks pass. Tests cover mobile/iPad detection, first-visit gating, installed/dismissed states, manual reopening, prompt consumption/errors, preference preservation and opaque icon dimensions. Browser checks on a fresh origin confirm the Warm Obsidian default, Android/iPhone guide content, icon loading, 320x740 fit, keyboard focus containment, Escape and no runtime errors. Actual Android/iOS OS installation dialogs still require a physical-device check. References: https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt_event and https://support.apple.com/en-az/guide/iphone/iphea86e5236/26/ios/26.

Production build, TypeScript and Git whitespace checks pass. Browser checks cover 320x740 and 390x844. At 320x740, 15 players including a long name fit in an independently scrolling list with no horizontal overflow or main-screen scroll; settings and Start stay visible. Checks cover adding/removing names, select-all topics, selected topic names, home navigation, 15 role reveals, reveal confirmation/cancel, three-spy results and replay. Settings checks cover all four theme choices, reload persistence, disabled blur in reduced effects, reduced motion, history remove/clear/undo, adding a saved name, help navigation, Escape, focus restoration and Tab containment. No runtime errors were recorded during the online game checks. With the isolated preview server stopped, the production app reloaded from cache, changed theme, started a new round and displayed its cached civilian illustration. These checks do not establish a real-device frame-rate benchmark.

The current redesign is finalized for GitHub publication.

Usability validation: `npm test` checks saved-settings migration, duplicate names and undo order, privacy-state preservation and background/blur/pagehide event handling, bilingual and Kurdish guess matching, optional-rule guards, one-shot results and round reset. Browser checks cover input focus via Add and Enter, quick-add, removal undo, a 14-player room plus recent-name suggestions at 320x740 without main/horizontal overflow, topic counts, safe-exit cancel/confirm, correct and incorrect guesses, guess cancellation, hint dismissal persistence, replay, normal play with guessing disabled and console errors. The browser's embedded tab-switch mechanism did not emit native visibility/focus events, so background lifecycle behavior was verified with event tests rather than an actual phone app switch.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

This is a Bun project: use `bunx`, not `npx`, including where the Expo docs show `npx`.

- `bunx expo install <package>` adds dependencies. Use it instead of `bun add`, because it picks SDK-compatible versions.
- `bunx expo install --fix` and `bunx expo-doctor` fix and diagnose version problems.
- Run `bun run check` before declaring any task done.

## Navigation & Routing

Every file in `src/app/` is an Expo Router screen or `_layout.tsx`. Keep components, hooks and utils outside it.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>`; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `bunx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Checks

- `vp install` after pulling changes.
- `vp check --fix` formats, lints and applies safe fixes.
- Before finishing run `vpr check` (format, lint, typecheck) and `vpr test`. `vpr typecheck` is the fast standalone `bun check`.

## Commenti

Non aggiungere commenti nel codice. Niente commenti esplicativi, TODO o note inline; lascia solo direttive tecniche indispensabili già presenti.

## App native

Per app Expo, Swift/iOS o Jetpack Compose/Android usa il simulatore/emulatore disponibile in T3 Code, non Ardia. Ardia CLI è per il web.

# iVoluntia Mobile

Volunteer mobile app for iVoluntia, built with **Expo SDK 58**, React Native, TypeScript, Expo Router and TanStack Query.

## Run it

```bash
npm install
npm start          # then scan the QR code with Expo Go (Android) or the Camera app (iOS)
```

Your phone and computer must be on the same Wi-Fi. If they can't connect, run `npx expo start --tunnel`.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Start the Metro dev server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (eslint-config-expo) |
| `npm run icons:build` | Regenerate `src/components/icons/registry.ts` from `assets/icons/` |

## Structure

```
app/                 Routes (Expo Router: every file is a screen, _layout.tsx = navigator)
src/components/      Shared UI (Button, TextField, Card, Dialog, ProgramCard, ...)
src/components/icons Icon component + generated registry
src/theme/           Design tokens (colors, typography, spacing, radii, shadows)
src/types/           Domain models + API types (mirror the ASP.NET Core API)
src/mocks/           Mock data and images (only imported by src/services)
src/services/        Data-access layer. Mocked now, with a simulated delay. Swap for the real API later
src/utils/           Formatting and image helpers
assets/icons/raw     SVGs exported from Figma
assets/icons/custom  Icons the design doesn't include, drawn to match
docs/                SCREENS.md (screen inventory + checklist), DESIGN_TOKENS.md
```

## Conventions

- Screens fetch data with `useQuery`/`useMutation` that call `src/services/*`. They never import mocks directly.
- Styles use tokens from `@/theme`. No raw hex values or magic numbers in screens.
- Each screen handles its loading (skeleton), empty and error (retry) states.

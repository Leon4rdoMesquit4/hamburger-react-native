# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Important: Expo Docs

Always read the **versioned** Expo docs at https://docs.expo.dev/versions/v56.0.0/ before writing any Expo-related code. APIs change across SDK versions.

## Commands

```bash
npm start              # start Metro bundler (interactive — press i/a/w)
npm run ios            # start and open iOS simulator
npm run android        # start and open Android emulator
npm run web            # start and open in browser
```

No test runner or linter is configured in this project yet.

## Architecture

- **Entry point**: `index.ts` — calls `registerRootComponent(App)`, which handles `AppRegistry` and ensures correct setup for both Expo Go and native builds.
- **Root component**: `App.tsx` — the single component tree root. Add screens, navigation, and providers here as the app grows.
- **Config**: `app.json` — Expo app metadata (name, icons, orientation, platform-specific options). Modify this to add new Expo SDK plugins or change build settings.
- **TypeScript**: `strict` mode enabled via `tsconfig.json`, extending Expo's base config.

## Expo SDK 56 stack

| Package | Purpose |
|---|---|
| expo ~56.0.4 | SDK base |
| react-native 0.85.3 | core |
| nativewind ^4.2.4 | Tailwind CSS for RN |
| tailwindcss ^3.4 | CSS engine (v3, not v4) |
| lucide-react-native ^1.16.0 | ícones (requer react-native-svg) |
| react-native-svg 15.15.4 | peer dep do Lucide |
| react-native-reanimated 4.3.1 | animações |
| react-native-safe-area-context ~5.7.0 | safe area |

When adding new Expo modules, prefer `npx expo install <package>` over plain `npm install` — it resolves the version compatible with SDK 56 automatically.

## NativeWind (Tailwind)

- Estilos via `className` nos componentes RN — NativeWind v4 não usa `styled()`.
- CSS global em [`global.css`](global.css), importado como side-effect em [`index.ts`](index.ts).
- Configuração de conteúdo e cores em [`tailwind.config.js`](tailwind.config.js) — adicionar novas pastas em `content[]` conforme a estrutura cresce.
- Tipos de `className` habilitados via [`nativewind-env.d.ts`](nativewind-env.d.ts).
- Metro wrappeado em [`metro.config.js`](metro.config.js) com `withNativeWind`.
- Babel configurado em [`babel.config.js`](babel.config.js) com `jsxImportSource: "nativewind"`.

## Ícones (Lucide)

```tsx
import { Flame } from 'lucide-react-native';
<Flame size={24} color="#000" />
```

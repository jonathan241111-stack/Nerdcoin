# Dual-App Language Architecture

This project now uses a dual-app architecture for instant English/Dutch language switching without dynamic translations or context overhead.

## Architecture Overview

Instead of dynamically switching languages at runtime, we build **two separate apps**:
- One completely in English (`/en/`)
- One completely in Dutch (`/nl/`)

Each app has its own entry point, translations baked in at build time, and manifest files.

## File Structure

```
/src
  /main-en.tsx              # English app entry point
  /main-nl.tsx              # Dutch app entry point
  /App-en.tsx               # English app routes
  /App-nl.tsx               # Dutch app routes
  /translations-en.ts       # Static English translations
  /translations-nl.ts       # Static Dutch translations
  /components
    /LanguageSwitcher.tsx   # Cross-app language switcher

/index-en.html              # English HTML entry
/index-nl.html              # Dutch HTML entry

/public
  /manifest-en.json         # English PWA manifest
  /manifest-nl.json         # Dutch PWA manifest
```

## Build Scripts

```bash
# Development (Dutch by default)
npm run dev              # Start Dutch version
npm run dev:en           # Start English version
npm run dev:nl           # Start Dutch version

# Production Build
npm run build            # Build both English and Dutch versions
npm run build:en         # Build only English version
npm run build:nl         # Build only Dutch version

# Preview
npm run preview:en       # Preview English build
npm run preview:nl       # Preview Dutch build
```

## How It Works

### 1. Build Configuration
- `vite.config.ts` uses the `VITE_LANG` environment variable to determine which language to build
- Builds output to separate directories: `dist/en/` and `dist/nl/`
- Each build uses its own HTML entry file and manifest

### 2. Static Translations
- Instead of dynamic `useLanguage()` hooks, each app imports static translations:
  - English app: `import { t } from './translations-en'`
  - Dutch app: `import { t } from './translations-nl'`
- Zero runtime overhead for language lookups

### 3. Language Switching
- The `LanguageSwitcher` component detects the current language from `VITE_APP_LANG`
- Switching languages performs a full page navigation to the other app's URL
- Current path is preserved via `localStorage` during the switch

### 4. Deployment
Both app versions should be deployed to the same domain with different paths:
```
yourdomain.com/en/        -> English app
yourdomain.com/nl/        -> Dutch app
```

## Benefits

1. **Zero Translation Overhead**: No dynamic lookups or context switches
2. **Fast Language Switching**: Simple URL-based navigation
3. **No Translation Errors**: All text is hardcoded at build time
4. **Better SEO**: Each language has its own URLs and metadata
5. **PWA Support**: Each language has its own manifest and service worker scope

## Migration Notes

The old `LanguageContext` and `LanguageProvider` are no longer needed for this architecture. Components that previously used `useLanguage()` should now import static translations directly:

**Before:**
```tsx
import { useLanguage } from '../context/LanguageContext';

function MyComponent() {
  const { t } = useLanguage();
  return <div>{t.common.loading}</div>;
}
```

**After (English app):**
```tsx
import { t } from '../translations-en';

function MyComponent() {
  return <div>{t.common.loading}</div>;
}
```

**After (Dutch app):**
```tsx
import { t } from '../translations-nl';

function MyComponent() {
  return <div>{t.common.loading}</div>;
}
```

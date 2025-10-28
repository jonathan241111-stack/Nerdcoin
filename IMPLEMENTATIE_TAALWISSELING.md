# Implementatie Dual-App Taalwisseling

## Overzicht

De app gebruikt nu een **dual-app architectuur** waarbij er twee volledig gescheiden apps worden gebouwd:
- **Engels** (`/en/`)
- **Nederlands** (`/nl/`)

Alle vertalingen zijn **statisch** en worden tijdens build-time ingebakken, niet dynamisch geladen tijdens runtime.

## Hoe Het Werkt

### 1. Centrale Vertaalbibliotheek

Het bestand `src/lib/translations.ts` bevat de slimme logica:

```typescript
import { t as enTranslations } from '../translations-en';
import { t as nlTranslations } from '../translations-nl';

const LANG = import.meta.env.VITE_APP_LANG || 'nl';

export const t = LANG === 'en' ? enTranslations : nlTranslations;
export const currentLanguage = LANG;
```

Dit betekent dat tijdens de build:
- Voor **Engels**: `VITE_LANG=en` → `t` bevat alle Engelse teksten
- Voor **Nederlands**: `VITE_LANG=nl` → `t` bevat alle Nederlandse teksten

### 2. Component Gebruik

**Oud systeem** (gebruikt LanguageContext):
```tsx
import { useLanguage } from '../context/LanguageContext';

function MyComponent() {
  const { t } = useLanguage();  // ❌ Dynamisch, traag
  return <div>{t.common.loading}</div>;
}
```

**Nieuw systeem** (gebruikt statische vertalingen):
```tsx
import { t } from '../lib/translations';

function MyComponent() {
  // t is direct beschikbaar, geen hook nodig! ✅
  return <div>{t.common.loading}</div>;
}
```

### 3. Taalwisseling

De `LanguageSwitcher` component (in `src/components/LanguageSwitcher.tsx`) zorgt voor het wisselen tussen talen:

```tsx
const switchLanguage = () => {
  const targetLang = currentLang === 'en' ? 'nl' : 'en';
  const baseUrl = window.location.origin;
  const newUrl = `${baseUrl}/${targetLang}${currentPath}`;

  window.location.href = newUrl;  // Full page reload naar andere app
};
```

## Build & Deploy

### Development

```bash
# Start Nederlandse versie (standaard)
npm run dev

# Start Engelse versie
npm run dev:en

# Start Nederlandse versie (expliciet)
npm run dev:nl
```

### Production

```bash
# Build beide versies
npm run build

# Output:
# dist/en/  → Engelse app
# dist/nl/  → Nederlandse app
```

### Deploy Structuur

```
jouwdomein.com/
├── en/
│   ├── index.html         (Engels)
│   ├── assets/
│   └── manifest-en.json
└── nl/
    ├── index.html         (Nederlands)
    ├── assets/
    └── manifest-nl.json
```

## Voordelen

1. **⚡ Snelheid**: Geen runtime vertaling lookups, alles is statisch
2. **🎯 Accuratesse**: Geen vertaal fouten, alles is vooraf gecontroleerd
3. **🔧 Eenvoud**: Geen complexe context systemen meer
4. **📦 Kleinere Bundles**: Elke app bevat maar 1 taalset
5. **🌐 SEO**: Elke taal heeft eigen URLs en metadata

## Belangrijke Bestanden

| Bestand | Doel |
|---------|------|
| `src/lib/translations.ts` | Centrale vertaalbibliotheek |
| `src/translations-en.ts` | Alle Engelse teksten |
| `src/translations-nl.ts` | Alle Nederlandse teksten |
| `src/main-en.tsx` | Engels app entry point |
| `src/main-nl.tsx` | Nederlands app entry point |
| `src/App-en.tsx` | Engels app routing |
| `src/App-nl.tsx` | Nederlands app routing |
| `src/components/LanguageSwitcher.tsx` | Taalwisselaar button |
| `index-en.html` | Engels HTML template |
| `index-nl.html` | Nederlands HTML template |
| `public/manifest-en.json` | Engels PWA manifest |
| `public/manifest-nl.json` | Nederlands PWA manifest |

## Migratie Checklist

- [x] Centrale vertaalbibliotheek aangemaakt
- [x] Statische vertaalbestanden gemaakt
- [x] Language-specific entry points gemaakt
- [x] Alle componenten geüpdatet naar statische vertalingen
- [x] LanguageSwitcher component gemaakt
- [x] Build scripts geconfigureerd
- [x] HTML entry bestanden gemaakt
- [x] PWA manifests gemaakt

## Testen

Na deployment, test dat:

1. `/en/` toont **Engels**
2. `/nl/` toont **Nederlands**
3. Taalwisselaar werkt en behoudt huidige pagina
4. Alle UI tekst is correct vertaald
5. PWA installatie werkt in beide talen

## Troubleshooting

**Probleem**: App toont nog steeds verkeerde taal
**Oplossing**: Check dat component `import { t } from '../lib/translations'` gebruikt, niet `useLanguage()`

**Probleem**: Build faalt
**Oplossing**: Zorg dat `VITE_LANG` environment variabele correct is gezet

**Probleem**: Taalwisselaar werkt niet
**Oplossing**: Check dat beide versies correct zijn gedeployed op `/en/` en `/nl/` paden

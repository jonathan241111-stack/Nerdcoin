# Crypto Trading Analysis - Mobile App

Een geavanceerde cryptocurrency trading analyse app beschikbaar als web app, PWA en native mobile app.

## 🚀 Features

- **Real-time Prijsdata**: Live cryptocurrency prijzen van meerdere exchanges
- **Technische Analyse**: RSI, MACD, Bollinger Bands en meer
- **AI-Powered Analyse**: Intelligente marktanalyse met DeepSeek AI
- **Mobiele Optimalisatie**: Native mobile app voor iOS en Android
- **PWA Support**: Installeerbaar als Progressive Web App
- **Punten Systeem**: Verdien en besteed punten voor premium features
- **Multi-platform**: Web, PWA, iOS en Android

## 📱 Platforms

### Web App
```bash
npm run dev
```
Toegankelijk via browser op http://localhost:5173

### Progressive Web App (PWA)
```bash
npm run pwa:build
npm run preview
```
Installeerbaar via browser met offline support

### Mobile App (React Native/Expo)
```bash
# Start development server
npm run mobile:dev

# Run on Android
npm run mobile:android

# Run on iOS  
npm run mobile:ios

# Build for production
npm run mobile:build
```

## 🛠️ Installatie

1. **Clone de repository**
```bash
git clone <repository-url>
cd crypto-trading-app
```

2. **Installeer dependencies**
```bash
npm install
```

3. **Configureer environment variabelen**
```bash
cp .env.example .env
# Voeg je OpenAI API key toe aan .env
```

4. **Start de gewenste platform**
```bash
# Web development
npm run dev

# Mobile development
npm run mobile:dev
```

## 📦 Project Structuur

```
├── src/                    # Web app source code
│   ├── components/         # React components
│   ├── pages/             # Web app pages
│   ├── lib/               # Utilities en services
│   └── context/           # React context providers
├── mobile/                # Mobile app source code
│   ├── screens/           # Mobile screens
│   └── App.tsx           # Mobile app entry point
├── public/               # Static assets
└── dist/                # Build output
```

## 🔧 Technologieën

### Web App
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Vite** - Build tool
- **React Router** - Navigation

### Mobile App
- **React Native** - Mobile framework
- **Expo** - Development platform
- **React Navigation** - Mobile navigation
- **NativeWind** - Tailwind for React Native

### Backend Services
- **OpenAI/DeepSeek** - AI analysis
- **Multiple Crypto APIs** - Real-time data
- **PWA Service Worker** - Offline support

## 📊 Features Detail

### Real-time Data
- Bitvavo, CoinGecko, Kraken API integratie
- Live prijsupdates elke 5-10 seconden
- Historische data opslag en analyse

### Technische Analyse
- RSI (Relative Strength Index)
- MACD (Moving Average Convergence Divergence)
- Bollinger Bands
- Support/Resistance levels
- Volume analyse

### AI Analyse
- Intelligente marktanalyse
- Risico assessment
- Handelssignalen
- Prijsvoorspellingen
- Sentiment analyse

### Mobile Features
- Touch-optimized interface
- Swipe gestures voor charts
- Push notificaties (toekomstig)
- Offline data caching
- Native performance

## 🚀 Deployment

### Web App
```bash
npm run build
# Deploy dist/ folder naar hosting provider
```

### PWA
```bash
npm run pwa:build
# Deploy met service worker support
```

### Mobile App
```bash
# Android
npm run mobile:build -- --platform android

# iOS
npm run mobile:build -- --platform ios
```

## 🔐 Security

- API keys worden veilig opgeslagen
- Geen gevoelige data in localStorage
- HTTPS verplicht voor productie
- Rate limiting voor API calls

## 📈 Performance

- Lazy loading van components
- Optimized bundle splitting
- Service worker caching
- Efficient state management
- Minimal re-renders

## 🤝 Contributing

1. Fork de repository
2. Maak een feature branch
3. Commit je changes
4. Push naar de branch
5. Open een Pull Request

## 📄 License

MIT License - zie LICENSE file voor details

## 🆘 Support

Voor vragen of problemen:
- Open een GitHub issue
- Check de documentation
- Contact de ontwikkelaars

---

**Crypto Trading Analysis** - Professionele cryptocurrency analyse voor iedereen 📈
# 🤖 AI Self-Learning News System

## Overzicht

Dit project bevat nu een volledig autonoom, zelf-lerend AI systeem dat 24/7 cryptocurrency nieuws monitort, analyseert met OpenAI GPT-4, voorspellingen maakt, en zichzelf continu verbetert op basis van resultaten.

## Features

### ✅ Geïmplementeerde Functionaliteit

#### 1. **Real-Time Nieuws Aggregatie**
- 📰 Haalt automatisch nieuws op van meerdere bronnen:
  - CryptoCompare API
  - Mock RSS feeds (CoinDesk, Cointelegraph, etc.)
  - Gemakkelijk uit te breiden met meer bronnen
- ⏱️ Update elke 30 seconden voor breaking news
- 🔍 Detecteert automatisch relevante cryptocurrency per artikel
- 🚨 Identificeert breaking news (Trump, Musk, SEC, ETF, etc.)
- 💾 Slaat alle nieuws op in Supabase database

#### 2. **AI Nieuws Analyse Engine**
- 🤖 OpenAI GPT-4 analyseert elk nieuwsartikel:
  - Sentiment (positive, negative, neutral)
  - Impact score (0-100)
  - Categorie (breaking, important, regular)
  - Nederlandse AI samenvatting
  - Keyword extractie
  - Prijs impact voorspelling (bullish, bearish, neutral)
  - Confidence score (0-100%)
  - Voorspelde prijsverandering percentage
  - Tijdsframe (1h, 4h, 24h, 7d)
- 📊 Alle voorspellingen worden opgeslagen met timestamp en huidige prijs

#### 3. **Zelf-Lerend Systeem**
- 🧠 Evalueert automatisch alle voorspellingen na de voorspelde tijdsperiode
- 📈 Vergelijkt AI voorspelling met werkelijke markt beweging
- ✅ Berekent accuracy score per voorspelling
- 📊 Genereert dagelijkse performance metrics:
  - Totaal aantal voorspellingen
  - Aantal correcte voorspellingen
  - Accuracy rate percentage
  - Gemiddelde confidence
  - Beste performing timeframes/strategieën
- 💡 Genereert automatisch improvement suggestions
- 🔄 Past AI parameters aan voor betere accuracy
- 📝 Track volledige model evolutie met versioning

#### 4. **Push Notification Systeem**
- 🔔 Browser push notifications voor breaking news
- 🎯 Smart filtering op basis van user preferences:
  - Alert threshold (breaking, important, all)
  - Preferred cryptocurrencies
  - Preferred news sources
  - Custom keywords tracking
  - Quiet hours support
- 📳 Vibration feedback (mobile)
- 🔊 Audio alerts (verschillende voor breaking vs regular)
- 📊 Real-time Supabase subscriptions voor instant updates

#### 5. **Nieuws Dashboard UI**
- 📰 Real-time nieuws feed met live updates
- 🎨 Visual indicators:
  - Breaking news badges (animated pulse)
  - Sentiment icons (green ↑, red ↓, gray →)
  - Impact score met color coding
  - Keyword tags
- 🔍 Filters:
  - All / Breaking / Important
  - Per cryptocurrency (BTC, ETH, SOL, XRP, ADA)
- 🤖 AI Insights per crypto
- 👁️ Mark as read functionaliteit
- 🔗 Direct link naar origineel artikel

#### 6. **AI Performance Dashboard**
- 📊 Live performance metrics:
  - Daily accuracy rate
  - Total vs correct predictions
  - Average confidence score
  - 7-day trend analysis
- 📈 Historical performance visualization
- 💡 AI improvement notes en suggestions
- ⚡ Manual trigger voor on-demand evaluatie

#### 7. **AI System Orchestrator**
- 🎛️ Centraal control panel voor hele systeem
- ▶️ Start/Stop functionality
- 📊 Real-time system status monitoring
- 🔧 Manual analysis trigger
- 🖥️ Browser console commands (window.aiSystem)

## Database Schema

### Tabellen

1. **crypto_news**
   - Alle nieuws items met AI analyse
   - Includes: title, description, source, sentiment, impact_score, ai_summary, keywords

2. **ai_predictions**
   - AI voorspellingen met outcomes
   - Includes: prediction_value, confidence_score, reasoning, actual_outcome, accuracy_score

3. **ai_learning_metrics**
   - Dagelijkse performance metrics
   - Includes: accuracy_rate, total/correct predictions, improvement_notes

4. **ai_model_versions**
   - AI model evolution tracking
   - Includes: version, parameters, performance_summary

5. **user_news_preferences**
   - User notificatie instellingen
   - Includes: alert_threshold, preferred_cryptos, quiet_hours

6. **user_news_interactions**
   - User gedrag tracking voor personalization

7. **news_sources_reliability**
   - AI leert welke bronnen meest betrouwbaar zijn

## Hoe Te Gebruiken

### 1. Start het Systeem

Navigeer naar `/ai-news` pagina en klik op "Start AI System":

```
1. News aggregator start (haalt nieuws elke 30s)
2. AI analyzer start (analyseert nieuws elke 60s)
3. Self-learning engine start (evalueert elk uur)
4. Notification service start (monitors breaking news)
```

### 2. Browser Console Commands

Open browser console en gebruik:

```javascript
// Check system status
window.aiSystem.getStatus()

// Start system
window.aiSystem.initialize()

// Stop system
window.aiSystem.shutdown()

// Trigger manual analysis
window.aiSystem.triggerManualAnalysis()
```

### 3. Notifications Inschakelen

1. Klik op "Alerts Uit" knop in dashboard
2. Browser vraagt om permission
3. Accepteer notifications
4. Test met "Test Notificatie" knop

### 4. View Performance

Check AI Performance Dashboard voor:
- Realtime accuracy metrics
- Historical trends
- Improvement suggestions

## Technical Architecture

### Services

```
src/lib/
├── supabase.ts                    # Database client & types
├── realtime-news-aggregator.ts    # News fetching from APIs
├── ai-news-analyzer.ts            # OpenAI analysis engine
├── self-learning-engine.ts        # ML evaluation & improvement
├── notification-service.ts        # Push notifications
└── ai-system-orchestrator.ts     # Central orchestration
```

### Components

```
src/components/
├── AINewsDashboard.tsx            # News feed UI
├── AIPerformanceDashboard.tsx     # Metrics visualization
└── (other existing components)
```

### Pages

```
src/pages/
├── AINews.tsx                     # Main AI news page
└── (other existing pages)
```

## Configuration

### Environment Variables

Required in `.env`:

```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key
VITE_OPENAI_API_KEY=your_openai_key

# Optional (for additional news sources)
VITE_CRYPTOCOMPARE_API_KEY=your_key
VITE_NEWS_API_KEY=your_key
```

### Customization

#### Add More News Sources

Edit `src/lib/realtime-news-aggregator.ts`:

```typescript
private async fetchYourCustomSource(): Promise<RawNewsItem[]> {
  // Your custom news fetching logic
  return newsItems;
}

// Add to fetchAllNews():
const customNews = await this.fetchYourCustomSource();
allNews = [...allNews, ...customNews];
```

#### Adjust AI Parameters

Edit `src/lib/ai-news-analyzer.ts` - modify the prompt or model:

```typescript
const completion = await openai.chat.completions.create({
  model: 'gpt-4-turbo-preview', // Change model
  temperature: 0.7,              // Adjust creativity
  // ...
});
```

#### Modify Update Intervals

Edit intervals in respective services:

```typescript
// News aggregation (default: 30s)
await newsAggregator.start(30);

// AI analysis (default: 60s)
setInterval(async () => {
  await aiNewsAnalyzer.analyzeUnprocessedNews();
}, 60000);

// Self-learning (default: 60min)
await selfLearningEngine.startContinuousLearning(60);
```

## Self-Learning Process

### How It Works

```
1. NEWS FETCH
   ↓
2. AI ANALYSIS + PREDICTION
   - Makes prediction: Bullish/Bearish/Neutral
   - Assigns confidence: 0-100%
   - Predicts price change: -10% to +10%
   - Sets timeframe: 1h/4h/24h/7d
   - Saves to database with current price
   ↓
3. WAIT FOR TIMEFRAME
   ↓
4. EVALUATE PREDICTION
   - Fetch current price
   - Calculate actual price change
   - Compare with prediction
   - Calculate accuracy score
   - Mark as correct/incorrect
   ↓
5. LEARN & IMPROVE
   - Aggregate daily metrics
   - Calculate overall accuracy rate
   - Identify best performing strategies
   - Generate improvement suggestions
   - Adjust AI parameters
   ↓
6. REPEAT (Continuous Loop)
```

### Performance Improvement

The system learns by:

1. **Tracking Success Rate**
   - Which predictions were correct
   - Which timeframes perform best
   - Which confidence levels are most accurate

2. **Adjusting Parameters**
   - If overconfident: reduce confidence scores
   - If underperforming: increase validation strictness
   - If certain timeframes fail: adjust weights

3. **Source Reliability**
   - Tracks which news sources lead to accurate predictions
   - Gives more weight to reliable sources
   - Filters out unreliable sources

## Future Enhancements

### Planned Features

- [ ] Email notifications for critical news
- [ ] Telegram bot integration
- [ ] Custom AI model training on historical data
- [ ] Multi-language support (English, Dutch, etc.)
- [ ] Social media sentiment (Twitter/X, Reddit)
- [ ] Technical analysis correlation
- [ ] Portfolio-specific alerts
- [ ] Webhook support for external integrations
- [ ] Mobile app with native push notifications

### Possible Improvements

- [ ] Add more news sources (Bloomberg, Reuters API)
- [ ] Implement rate limiting for API calls
- [ ] Add caching layer (Redis)
- [ ] Create admin dashboard for system monitoring
- [ ] Add A/B testing for different AI strategies
- [ ] Implement reinforcement learning
- [ ] Add explainability features (why did AI predict this?)
- [ ] Create API for third-party access

## Troubleshooting

### Common Issues

**Problem:** News not fetching
- Check Supabase connection
- Verify API keys in .env
- Check browser console for errors

**Problem:** AI analysis not working
- Verify OpenAI API key is valid
- Check API rate limits
- Monitor browser console logs

**Problem:** Notifications not showing
- Grant browser notification permission
- Check if system is running
- Test with "Test Notificatie" button

**Problem:** Database errors
- Check Supabase RLS policies
- Verify migrations ran successfully
- Check database logs in Supabase dashboard

### Debug Mode

Enable verbose logging:

```javascript
// In browser console
localStorage.setItem('debug', 'ai-system:*');
```

## Contributing

To add new features:

1. Create new service in `src/lib/`
2. Add to orchestrator initialization
3. Create UI components
4. Update database schema if needed
5. Add tests
6. Update this documentation

## License

MIT

---

**Built with:** React, TypeScript, Supabase, OpenAI GPT-4, Tailwind CSS

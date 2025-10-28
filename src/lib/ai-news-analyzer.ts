import OpenAI from 'openai';
import { supabase, CryptoNews, AIPrediction } from './supabase';
import { fetchMarketData } from './api';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true
});

interface NewsAnalysis {
  sentiment: 'positive' | 'negative' | 'neutral';
  impactScore: number;
  category: 'breaking' | 'important' | 'regular';
  summary: string;
  keywords: string[];
  priceImpact: 'bullish' | 'bearish' | 'neutral';
  confidence: number;
  reasoning: string;
  predictedPriceChange: number;
  timeframe: '1h' | '4h' | '24h' | '7d';
}

export class AINewsAnalyzer {
  private isAnalyzing = false;

  async analyzeNews(news: CryptoNews): Promise<NewsAnalysis | null> {
    try {
      console.log(`🤖 AI analyzing: ${news.title}`);

      const prompt = `Je bent een expert cryptocurrency markt analist. Analyseer dit nieuws artikel en geef een gedetailleerde analyse:

Titel: ${news.title}
Beschrijving: ${news.description || 'Geen beschrijving'}
Bron: ${news.source}
Cryptocurrency: ${news.crypto_symbol}

Geef je analyse in dit EXACT JSON formaat (zonder extra text):
{
  "sentiment": "positive/negative/neutral",
  "impactScore": 0-100,
  "category": "breaking/important/regular",
  "summary": "Nederlandse samenvatting in 1-2 zinnen",
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "priceImpact": "bullish/bearish/neutral",
  "confidence": 0-100,
  "reasoning": "Waarom deze voorspelling in 2-3 zinnen",
  "predictedPriceChange": -10 tot +10 percentage,
  "timeframe": "1h/4h/24h/7d"
}

Evaluatie criteria:
- Breaking news: Trump, Musk, SEC beslissingen, grote hacks, ETF approvals
- Impact score: Hoe groot de markt impact (Trump = 90-100, routine update = 20-30)
- Confidence: Hoe zeker ben je van de voorspelling
- Price change: Realistische voorspelling (-10% tot +10%)`;

      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'Je bent een expert cryptocurrency analist die objectieve, data-driven analyses maakt. Antwoord alleen in valid JSON format.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 800,
        response_format: { type: 'json_object' }
      });

      const responseText = completion.choices[0].message.content;
      if (!responseText) {
        throw new Error('No response from AI');
      }

      const analysis: NewsAnalysis = JSON.parse(responseText);

      await this.saveAnalysisToDatabase(news, analysis);

      console.log(`✅ Analysis complete: ${analysis.priceImpact} (${analysis.confidence}% confidence)`);

      return analysis;
    } catch (error) {
      console.error('❌ AI analysis error:', error);
      return null;
    }
  }

  private async saveAnalysisToDatabase(news: CryptoNews, analysis: NewsAnalysis) {
    try {
      const { data: updatedNews, error: updateError } = await supabase
        .from('crypto_news')
        .update({
          sentiment: analysis.sentiment,
          impact_score: analysis.impactScore,
          category: analysis.category,
          ai_summary: analysis.summary,
          keywords: analysis.keywords
        })
        .eq('id', news.id)
        .select()
        .single();

      if (updateError) {
        console.error('Error updating news:', updateError);
        return;
      }

      const marketData = await fetchMarketData(`${news.crypto_symbol}-EUR`);
      const currentPrice = marketData.price || marketData.geckoPrice || marketData.averagePrice || 0;

      const { error: predictionError } = await supabase
        .from('ai_predictions')
        .insert({
          news_id: news.id,
          crypto_symbol: news.crypto_symbol,
          prediction_type: 'price_movement',
          prediction_value: analysis.priceImpact,
          confidence_score: analysis.confidence,
          reasoning: analysis.reasoning,
          price_at_prediction: currentPrice,
          predicted_price_change: analysis.predictedPriceChange,
          predicted_timeframe: analysis.timeframe
        });

      if (predictionError) {
        console.error('Error saving prediction:', predictionError);
      }

    } catch (error) {
      console.error('Database save error:', error);
    }
  }

  async analyzeUnprocessedNews() {
    if (this.isAnalyzing) {
      console.log('⏳ Already analyzing...');
      return;
    }

    this.isAnalyzing = true;

    try {
      const { data: unprocessedNews, error } = await supabase
        .from('crypto_news')
        .select('*')
        .is('ai_summary', null)
        .order('published_at', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Error fetching unprocessed news:', error);
        return;
      }

      if (!unprocessedNews || unprocessedNews.length === 0) {
        console.log('✅ All news analyzed');
        return;
      }

      console.log(`📊 Analyzing ${unprocessedNews.length} unprocessed news items...`);

      for (const news of unprocessedNews) {
        await this.analyzeNews(news);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

    } catch (error) {
      console.error('Error in batch analysis:', error);
    } finally {
      this.isAnalyzing = false;
    }
  }

  async getAIInsights(cryptoSymbol: string): Promise<string> {
    try {
      const { data: recentNews } = await supabase
        .from('crypto_news')
        .select('*')
        .eq('crypto_symbol', cryptoSymbol)
        .not('ai_summary', 'is', null)
        .order('published_at', { ascending: false })
        .limit(5);

      if (!recentNews || recentNews.length === 0) {
        return 'Geen recente nieuws analyse beschikbaar.';
      }

      const { data: predictions } = await supabase
        .from('ai_predictions')
        .select('*')
        .eq('crypto_symbol', cryptoSymbol)
        .order('predicted_at', { ascending: false })
        .limit(5);

      const positiveNews = recentNews.filter(n => n.sentiment === 'positive').length;
      const negativeNews = recentNews.filter(n => n.sentiment === 'negative').length;
      const avgImpact = recentNews.reduce((sum, n) => sum + (n.impact_score || 0), 0) / recentNews.length;

      const bullishPredictions = predictions?.filter(p => p.prediction_value === 'bullish').length || 0;
      const bearishPredictions = predictions?.filter(p => p.prediction_value === 'bearish').length || 0;

      const insights = `
🤖 AI MARKT ANALYSE voor ${cryptoSymbol}

📰 Nieuws Sentiment (laatste 5 items):
   Positief: ${positiveNews} | Negatief: ${negativeNews} | Neutraal: ${recentNews.length - positiveNews - negativeNews}

📊 Gemiddelde Impact Score: ${avgImpact.toFixed(0)}/100

🎯 AI Voorspellingen:
   Bullish: ${bullishPredictions} | Bearish: ${bearishPredictions}

💡 Laatste Analyse:
${recentNews[0].ai_summary}

🔮 AI Confidence: ${predictions?.[0]?.confidence_score || 0}%
      `.trim();

      return insights;
    } catch (error) {
      console.error('Error getting AI insights:', error);
      return 'Fout bij ophalen AI insights.';
    }
  }
}

export const aiNewsAnalyzer = new AINewsAnalyzer();

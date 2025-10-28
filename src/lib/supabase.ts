import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface CryptoNews {
  id: string;
  title: string;
  description: string | null;
  content: string | null;
  source: string;
  url: string;
  published_at: string;
  fetched_at: string;
  crypto_symbol: string;
  sentiment: 'positive' | 'negative' | 'neutral' | null;
  impact_score: number | null;
  category: 'breaking' | 'important' | 'regular' | null;
  ai_summary: string | null;
  keywords: string[] | null;
  created_at: string;
}

export interface AIPrediction {
  id: string;
  news_id: string | null;
  crypto_symbol: string;
  prediction_type: 'price_movement' | 'sentiment' | 'impact';
  prediction_value: string;
  confidence_score: number | null;
  reasoning: string;
  price_at_prediction: number;
  predicted_price_change: number | null;
  predicted_timeframe: '1h' | '4h' | '24h' | '7d' | '30d' | null;
  actual_price_change: number | null;
  actual_outcome: string | null;
  accuracy_score: number | null;
  was_correct: boolean | null;
  predicted_at: string;
  evaluated_at: string | null;
  created_at: string;
}

export interface AILearningMetrics {
  id: string;
  metric_date: string;
  total_predictions: number;
  correct_predictions: number;
  accuracy_rate: number;
  avg_confidence: number;
  best_performing_strategy: string | null;
  improvement_notes: string | null;
  model_version: string | null;
  created_at: string;
}

export interface NewsSourceReliability {
  id: string;
  source_name: string;
  total_articles: number;
  accurate_predictions: number;
  reliability_score: number;
  avg_impact_score: number;
  last_evaluated: string;
  created_at: string;
}

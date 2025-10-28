/*
  # AI News & Learning System Database Schema

  ## Overview
  Complete database schema voor een zelf-lerend AI systeem dat crypto nieuws analyseert,
  voorspellingen maakt, en zichzelf continu verbetert.

  ## New Tables

  ### 1. `crypto_news`
  Opslag van alle nieuws items met AI analyse
  - `id` (uuid, primary key)
  - `title` (text) - Nieuws titel
  - `description` (text) - Nieuws beschrijving
  - `content` (text) - Volledige nieuws content
  - `source` (text) - Nieuws bron (CoinDesk, Bloomberg, etc)
  - `url` (text) - Link naar origineel artikel
  - `published_at` (timestamptz) - Publicatie datum
  - `fetched_at` (timestamptz) - Wanneer opgehaald
  - `crypto_symbol` (text) - Gerelateerde crypto (BTC, ETH, etc)
  - `sentiment` (text) - AI sentiment: positive, negative, neutral
  - `impact_score` (integer) - AI impact score 0-100
  - `category` (text) - Breaking, Important, Regular
  - `ai_summary` (text) - AI gegenereerde samenvatting
  - `keywords` (text[]) - Geëxtraheerde keywords
  - `created_at` (timestamptz)

  ### 2. `ai_predictions`
  AI voorspellingen met outcomes voor machine learning
  - `id` (uuid, primary key)
  - `news_id` (uuid) - Link naar nieuws item
  - `crypto_symbol` (text) - Cryptocurrency
  - `prediction_type` (text) - price_movement, sentiment, impact
  - `prediction_value` (text) - Bullish, Bearish, Neutral
  - `confidence_score` (numeric) - 0-100%
  - `reasoning` (text) - AI reasoning voor voorspelling
  - `price_at_prediction` (numeric) - Prijs op moment van voorspelling
  - `predicted_price_change` (numeric) - Voorspelde percentage verandering
  - `predicted_timeframe` (text) - 1h, 4h, 24h, 7d
  - `actual_price_change` (numeric) - Werkelijke verandering (na timeframe)
  - `actual_outcome` (text) - Wat er echt gebeurde
  - `accuracy_score` (numeric) - Hoe accuraat was voorspelling
  - `was_correct` (boolean) - Simpel: juist of fout
  - `predicted_at` (timestamptz)
  - `evaluated_at` (timestamptz) - Wanneer outcome gemeten
  - `created_at` (timestamptz)

  ### 3. `ai_learning_metrics`
  Performance tracking voor zelf-lerend systeem
  - `id` (uuid, primary key)
  - `metric_date` (date) - Datum van metric
  - `total_predictions` (integer) - Aantal voorspellingen
  - `correct_predictions` (integer) - Aantal correcte voorspellingen
  - `accuracy_rate` (numeric) - Percentage correct
  - `avg_confidence` (numeric) - Gemiddelde confidence
  - `best_performing_strategy` (text) - Welke strategie werkte best
  - `improvement_notes` (text) - AI notities over verbeteringen
  - `model_version` (text) - Versie van AI model
  - `created_at` (timestamptz)

  ### 4. `ai_model_versions`
  Track AI model evolutie en improvements
  - `id` (uuid, primary key)
  - `version` (text) - Versie nummer (v1.0, v1.1, etc)
  - `description` (text) - Wat is veranderd
  - `parameters` (jsonb) - Model parameters
  - `accuracy_improvement` (numeric) - Verbetering t.o.v. vorige versie
  - `deployed_at` (timestamptz)
  - `is_active` (boolean) - Is dit de actieve versie
  - `performance_summary` (jsonb) - Performance stats
  - `created_at` (timestamptz)

  ### 5. `user_news_preferences`
  Gebruiker instellingen voor nieuws alerts
  - `id` (uuid, primary key)
  - `user_id` (uuid) - User ID (from auth)
  - `preferred_cryptos` (text[]) - Welke crypto's volgen
  - `alert_threshold` (text) - Breaking, Important, All
  - `notification_enabled` (boolean)
  - `email_notifications` (boolean)
  - `push_notifications` (boolean)
  - `preferred_sources` (text[]) - Voorkeur nieuws bronnen
  - `keywords_to_track` (text[]) - Custom keywords
  - `quiet_hours_start` (time) - Geen alerts tijdens deze uren
  - `quiet_hours_end` (time)
  - `updated_at` (timestamptz)
  - `created_at` (timestamptz)

  ### 6. `user_news_interactions`
  Track hoe users reageren op nieuws (voor personalized AI)
  - `id` (uuid, primary key)
  - `user_id` (uuid)
  - `news_id` (uuid)
  - `action` (text) - viewed, dismissed, marked_useful, marked_not_useful
  - `interaction_time` (timestamptz)
  - `created_at` (timestamptz)

  ### 7. `news_sources_reliability`
  AI leert welke bronnen meest betrouwbaar zijn
  - `id` (uuid, primary key)
  - `source_name` (text) - Naam van bron
  - `total_articles` (integer) - Totaal aantal artikelen
  - `accurate_predictions` (integer) - Accurate voorspellingen gebaseerd op deze bron
  - `reliability_score` (numeric) - Betrouwbaarheid 0-100
  - `avg_impact_score` (numeric) - Gemiddelde impact
  - `last_evaluated` (timestamptz)
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS op alle tables
  - Users kunnen alleen eigen preferences lezen/schrijven
  - News en predictions zijn publiek leesbaar
  - Alleen system kan schrijven naar learning/metrics tables
*/

-- Create crypto_news table
CREATE TABLE IF NOT EXISTS crypto_news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  content text,
  source text NOT NULL,
  url text NOT NULL,
  published_at timestamptz NOT NULL,
  fetched_at timestamptz DEFAULT now(),
  crypto_symbol text NOT NULL,
  sentiment text CHECK (sentiment IN ('positive', 'negative', 'neutral')),
  impact_score integer CHECK (impact_score >= 0 AND impact_score <= 100),
  category text CHECK (category IN ('breaking', 'important', 'regular')),
  ai_summary text,
  keywords text[],
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_crypto_news_symbol ON crypto_news(crypto_symbol);
CREATE INDEX IF NOT EXISTS idx_crypto_news_published ON crypto_news(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_crypto_news_impact ON crypto_news(impact_score DESC);
CREATE INDEX IF NOT EXISTS idx_crypto_news_category ON crypto_news(category);

-- Create ai_predictions table
CREATE TABLE IF NOT EXISTS ai_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  news_id uuid REFERENCES crypto_news(id) ON DELETE CASCADE,
  crypto_symbol text NOT NULL,
  prediction_type text NOT NULL CHECK (prediction_type IN ('price_movement', 'sentiment', 'impact')),
  prediction_value text NOT NULL,
  confidence_score numeric CHECK (confidence_score >= 0 AND confidence_score <= 100),
  reasoning text NOT NULL,
  price_at_prediction numeric NOT NULL,
  predicted_price_change numeric,
  predicted_timeframe text CHECK (predicted_timeframe IN ('1h', '4h', '24h', '7d', '30d')),
  actual_price_change numeric,
  actual_outcome text,
  accuracy_score numeric CHECK (accuracy_score >= 0 AND accuracy_score <= 100),
  was_correct boolean,
  predicted_at timestamptz DEFAULT now(),
  evaluated_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_predictions_symbol ON ai_predictions(crypto_symbol);
CREATE INDEX IF NOT EXISTS idx_predictions_accuracy ON ai_predictions(accuracy_score DESC);
CREATE INDEX IF NOT EXISTS idx_predictions_date ON ai_predictions(predicted_at DESC);

-- Create ai_learning_metrics table
CREATE TABLE IF NOT EXISTS ai_learning_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_date date NOT NULL UNIQUE,
  total_predictions integer DEFAULT 0,
  correct_predictions integer DEFAULT 0,
  accuracy_rate numeric DEFAULT 0,
  avg_confidence numeric DEFAULT 0,
  best_performing_strategy text,
  improvement_notes text,
  model_version text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_learning_metrics_date ON ai_learning_metrics(metric_date DESC);

-- Create ai_model_versions table
CREATE TABLE IF NOT EXISTS ai_model_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  version text NOT NULL UNIQUE,
  description text NOT NULL,
  parameters jsonb DEFAULT '{}',
  accuracy_improvement numeric DEFAULT 0,
  deployed_at timestamptz DEFAULT now(),
  is_active boolean DEFAULT false,
  performance_summary jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_model_versions_active ON ai_model_versions(is_active) WHERE is_active = true;

-- Create user_news_preferences table
CREATE TABLE IF NOT EXISTS user_news_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  preferred_cryptos text[] DEFAULT ARRAY['BTC', 'ETH'],
  alert_threshold text DEFAULT 'important' CHECK (alert_threshold IN ('breaking', 'important', 'all')),
  notification_enabled boolean DEFAULT true,
  email_notifications boolean DEFAULT false,
  push_notifications boolean DEFAULT true,
  preferred_sources text[],
  keywords_to_track text[],
  quiet_hours_start time,
  quiet_hours_end time,
  updated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create user_news_interactions table
CREATE TABLE IF NOT EXISTS user_news_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  news_id uuid REFERENCES crypto_news(id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('viewed', 'dismissed', 'marked_useful', 'marked_not_useful')),
  interaction_time timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_interactions_user ON user_news_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_interactions_news ON user_news_interactions(news_id);

-- Create news_sources_reliability table
CREATE TABLE IF NOT EXISTS news_sources_reliability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_name text NOT NULL UNIQUE,
  total_articles integer DEFAULT 0,
  accurate_predictions integer DEFAULT 0,
  reliability_score numeric DEFAULT 50,
  avg_impact_score numeric DEFAULT 0,
  last_evaluated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE crypto_news ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_learning_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_model_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_news_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_news_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_sources_reliability ENABLE ROW LEVEL SECURITY;

-- RLS Policies: crypto_news (public read)
CREATE POLICY "Anyone can read news"
  ON crypto_news FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Service role can insert news"
  ON crypto_news FOR INSERT
  TO service_role
  WITH CHECK (true);

-- RLS Policies: ai_predictions (public read)
CREATE POLICY "Anyone can read predictions"
  ON ai_predictions FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Service role can manage predictions"
  ON ai_predictions FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- RLS Policies: ai_learning_metrics (public read)
CREATE POLICY "Anyone can read metrics"
  ON ai_learning_metrics FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Service role can manage metrics"
  ON ai_learning_metrics FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- RLS Policies: ai_model_versions (public read)
CREATE POLICY "Anyone can read model versions"
  ON ai_model_versions FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Service role can manage versions"
  ON ai_model_versions FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- RLS Policies: user_news_preferences (user-specific)
CREATE POLICY "Users can read own preferences"
  ON user_news_preferences FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON user_news_preferences FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON user_news_preferences FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies: user_news_interactions (user-specific)
CREATE POLICY "Users can read own interactions"
  ON user_news_interactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own interactions"
  ON user_news_interactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies: news_sources_reliability (public read)
CREATE POLICY "Anyone can read source reliability"
  ON news_sources_reliability FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Service role can manage reliability"
  ON news_sources_reliability FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Insert initial model version
INSERT INTO ai_model_versions (version, description, is_active, parameters)
VALUES (
  'v1.0',
  'Initial AI model with basic sentiment analysis and impact scoring',
  true,
  '{"sentiment_weight": 0.3, "impact_weight": 0.4, "source_weight": 0.3, "confidence_threshold": 70}'
) ON CONFLICT (version) DO NOTHING;

-- Insert default news sources with baseline reliability
INSERT INTO news_sources_reliability (source_name, reliability_score, total_articles)
VALUES 
  ('CoinDesk', 80, 0),
  ('Cointelegraph', 75, 0),
  ('Bloomberg Crypto', 90, 0),
  ('Reuters Crypto', 90, 0),
  ('The Block', 85, 0),
  ('Decrypt', 75, 0),
  ('BeInCrypto', 70, 0),
  ('CryptoNieuws', 70, 0),
  ('Bitcoin Magazine', 75, 0),
  ('Twitter/X', 60, 0)
ON CONFLICT (source_name) DO NOTHING;
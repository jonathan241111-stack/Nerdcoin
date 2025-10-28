/*
  # Coin Predictions System

  1. New Tables
    - `coin_predictions`
      - `id` (uuid, primary key)
      - `coin_symbol` (text) - Cryptocurrency symbol
      - `coin_name` (text) - Full name
      - `current_price` (numeric) - Current price in USD
      - `predicted_price_24h` (numeric) - Predicted price in 24 hours
      - `predicted_price_7d` (numeric) - Predicted price in 7 days
      - `predicted_price_30d` (numeric) - Predicted price in 30 days
      - `investment_score` (numeric) - Score 0-100
      - `confidence_score` (numeric) - Confidence percentage
      - `recommendation` (text) - STRONG_BUY, BUY, HOLD, SELL, STRONG_SELL
      - `reasoning` (jsonb) - Array of reasons
      - `signals` (jsonb) - Technical, fundamental, sentiment signals
      - `analyzed_at` (timestamptz) - When the analysis was done
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `coin_predictions` table
    - Add policy for anyone to read predictions (public data)
    - Add policy for system to insert predictions
*/

CREATE TABLE IF NOT EXISTS coin_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coin_symbol text NOT NULL,
  coin_name text NOT NULL,
  current_price numeric NOT NULL,
  predicted_price_24h numeric NOT NULL,
  predicted_price_7d numeric NOT NULL,
  predicted_price_30d numeric NOT NULL,
  investment_score numeric NOT NULL,
  confidence_score numeric NOT NULL,
  recommendation text NOT NULL,
  reasoning jsonb DEFAULT '[]'::jsonb,
  signals jsonb DEFAULT '{}'::jsonb,
  analyzed_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_coin_predictions_symbol ON coin_predictions(coin_symbol);
CREATE INDEX IF NOT EXISTS idx_coin_predictions_score ON coin_predictions(investment_score DESC);
CREATE INDEX IF NOT EXISTS idx_coin_predictions_analyzed_at ON coin_predictions(analyzed_at DESC);

ALTER TABLE coin_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read coin predictions"
  ON coin_predictions
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "System can insert coin predictions"
  ON coin_predictions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

/*
  # Fix RLS Policies for Anonymous News Inserts

  ## Changes
  - Add policy to allow anonymous users to insert news into crypto_news table
  - Add policy to allow anonymous users to update news (for AI analysis)
  - Add policy to allow anonymous inserts/updates to ai_predictions table
  
  ## Security Note
  This is necessary because the news aggregator and AI analyzer run in the browser
  using the anon key. In production, this should ideally be moved to an Edge Function.
  
  ## Tables Modified
  - crypto_news: Added INSERT and UPDATE policies for anon
  - ai_predictions: Added INSERT and UPDATE policies for anon
*/

-- Drop existing restrictive policies and recreate with broader access
DROP POLICY IF EXISTS "Service role can insert news" ON crypto_news;
DROP POLICY IF EXISTS "Service role can manage predictions" ON ai_predictions;
DROP POLICY IF EXISTS "Service role can manage metrics" ON ai_learning_metrics;

-- Allow anonymous users to insert news
CREATE POLICY "Anonymous can insert news"
  ON crypto_news FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow anonymous users to update news (for AI analysis)
CREATE POLICY "Anonymous can update news"
  ON crypto_news FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Allow anonymous to insert predictions
CREATE POLICY "Anonymous can insert predictions"
  ON ai_predictions FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow anonymous to update predictions
CREATE POLICY "Anonymous can update predictions"
  ON ai_predictions FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Recreate read policy with both anon and authenticated
DROP POLICY IF EXISTS "Anyone can read predictions" ON ai_predictions;
CREATE POLICY "Anyone can read predictions"
  ON ai_predictions FOR SELECT
  TO anon, authenticated, public
  USING (true);

-- Allow anonymous to insert/update learning metrics
CREATE POLICY "Anonymous can insert metrics"
  ON ai_learning_metrics FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anonymous can update metrics"
  ON ai_learning_metrics FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

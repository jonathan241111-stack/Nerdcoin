/*
  # User Cryptocurrency Preferences

  1. New Tables
    - `user_crypto_preferences`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users, nullable for anonymous users)
      - `session_id` (text, for anonymous user tracking)
      - `last_selected_crypto` (text, the most recently selected cryptocurrency)
      - `favorite_cryptos` (text array, list of favorited cryptocurrencies)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on `user_crypto_preferences` table
    - Policies for authenticated users to manage their own preferences
    - Policies for anonymous users to manage their session-based preferences
  
  3. Indexes
    - Index on user_id for fast lookups
    - Index on session_id for anonymous user lookups
*/

-- Create table
CREATE TABLE IF NOT EXISTS user_crypto_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id text,
  last_selected_crypto text NOT NULL DEFAULT 'BTC',
  favorite_cryptos text[] DEFAULT ARRAY['BTC', 'ETH']::text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE user_crypto_preferences ENABLE ROW LEVEL SECURITY;

-- Create policies for authenticated users
CREATE POLICY "Authenticated users can view own preferences"
  ON user_crypto_preferences
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can insert own preferences"
  ON user_crypto_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can update own preferences"
  ON user_crypto_preferences
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can delete own preferences"
  ON user_crypto_preferences
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create policies for anonymous users (session-based)
CREATE POLICY "Anonymous users can view own session preferences"
  ON user_crypto_preferences
  FOR SELECT
  TO anon
  USING (session_id IS NOT NULL AND user_id IS NULL);

CREATE POLICY "Anonymous users can insert session preferences"
  ON user_crypto_preferences
  FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL AND session_id IS NOT NULL);

CREATE POLICY "Anonymous users can update session preferences"
  ON user_crypto_preferences
  FOR UPDATE
  TO anon
  USING (session_id IS NOT NULL AND user_id IS NULL)
  WITH CHECK (user_id IS NULL AND session_id IS NOT NULL);

CREATE POLICY "Anonymous users can delete session preferences"
  ON user_crypto_preferences
  FOR DELETE
  TO anon
  USING (session_id IS NOT NULL AND user_id IS NULL);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_crypto_preferences_user_id 
  ON user_crypto_preferences(user_id);

CREATE INDEX IF NOT EXISTS idx_user_crypto_preferences_session_id 
  ON user_crypto_preferences(session_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS update_user_crypto_preferences_updated_at ON user_crypto_preferences;
CREATE TRIGGER update_user_crypto_preferences_updated_at
  BEFORE UPDATE ON user_crypto_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

/*
  # Twitter Data Caching System

  1. New Tables
    - `twitter_tweets`
      - `id` (text, primary key) - Tweet ID from Twitter API
      - `symbol` (text, indexed) - Cryptocurrency symbol
      - `text` (text) - Tweet content
      - `author_username` (text) - Twitter username
      - `author_name` (text) - Display name
      - `author_verified` (boolean) - Verification status
      - `author_followers` (integer) - Follower count
      - `likes` (integer) - Like count
      - `retweets` (integer) - Retweet count
      - `replies` (integer) - Reply count
      - `views` (integer, nullable) - View count
      - `sentiment` (text) - positive, negative, or neutral
      - `created_at` (timestamptz) - Tweet creation timestamp
      - `cached_at` (timestamptz) - Cache timestamp
      - `expires_at` (timestamptz) - Cache expiration (15 minutes)

    - `twitter_sentiment_summary`
      - `id` (uuid, primary key)
      - `symbol` (text, indexed) - Cryptocurrency symbol
      - `overall_sentiment` (text) - Overall sentiment score
      - `sentiment_score` (numeric) - Numeric sentiment score
      - `positive_pct` (numeric) - Percentage positive
      - `negative_pct` (numeric) - Percentage negative
      - `neutral_pct` (numeric) - Percentage neutral
      - `total_mentions` (integer) - Total tweet count
      - `total_engagement` (integer) - Total engagement metrics
      - `trending_hashtags` (text[]) - Array of trending hashtags
      - `top_influencers` (jsonb) - JSON array of top influencers
      - `created_at` (timestamptz) - Summary creation timestamp
      - `expires_at` (timestamptz) - Cache expiration (15 minutes)

  2. Security
    - Enable RLS on both tables
    - Add policies for public read access
    - Add policies for authenticated insert/update

  3. Important Notes
    - Twitter data cached for 15 minutes to respect rate limits
    - Automatic cleanup of expired cache entries
    - Indexed by symbol for fast lookups
*/

-- Create twitter_tweets table
CREATE TABLE IF NOT EXISTS twitter_tweets (
  id text PRIMARY KEY,
  symbol text NOT NULL,
  text text NOT NULL,
  author_username text NOT NULL,
  author_name text NOT NULL,
  author_verified boolean DEFAULT false,
  author_followers integer DEFAULT 0,
  likes integer DEFAULT 0,
  retweets integer DEFAULT 0,
  replies integer DEFAULT 0,
  views integer,
  sentiment text CHECK (sentiment IN ('positive', 'negative', 'neutral')),
  created_at timestamptz NOT NULL,
  cached_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '15 minutes')
);

-- Create index on symbol for fast lookups
CREATE INDEX IF NOT EXISTS idx_twitter_tweets_symbol ON twitter_tweets(symbol);

-- Create index on expires_at for cleanup queries
CREATE INDEX IF NOT EXISTS idx_twitter_tweets_expires_at ON twitter_tweets(expires_at);

-- Create twitter_sentiment_summary table
CREATE TABLE IF NOT EXISTS twitter_sentiment_summary (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol text NOT NULL,
  overall_sentiment text NOT NULL,
  sentiment_score numeric NOT NULL,
  positive_pct numeric DEFAULT 0,
  negative_pct numeric DEFAULT 0,
  neutral_pct numeric DEFAULT 0,
  total_mentions integer DEFAULT 0,
  total_engagement integer DEFAULT 0,
  trending_hashtags text[] DEFAULT '{}',
  top_influencers jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '15 minutes')
);

-- Create index on symbol for fast lookups
CREATE INDEX IF NOT EXISTS idx_twitter_sentiment_symbol ON twitter_sentiment_summary(symbol);

-- Create index on expires_at for cleanup queries
CREATE INDEX IF NOT EXISTS idx_twitter_sentiment_expires_at ON twitter_sentiment_summary(expires_at);

-- Enable Row Level Security
ALTER TABLE twitter_tweets ENABLE ROW LEVEL SECURITY;
ALTER TABLE twitter_sentiment_summary ENABLE ROW LEVEL SECURITY;

-- Public read policies (anyone can view cached Twitter data)
CREATE POLICY "Anyone can view cached tweets"
  ON twitter_tweets
  FOR SELECT
  TO public
  USING (expires_at > now());

CREATE POLICY "Anyone can view sentiment summaries"
  ON twitter_sentiment_summary
  FOR SELECT
  TO public
  USING (expires_at > now());

-- Authenticated users can insert new cache entries
CREATE POLICY "Authenticated users can cache tweets"
  ON twitter_tweets
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can cache sentiment"
  ON twitter_sentiment_summary
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Anonymous users can also insert (for Edge Functions)
CREATE POLICY "Anonymous can cache tweets"
  ON twitter_tweets
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anonymous can cache sentiment"
  ON twitter_sentiment_summary
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Function to clean up expired cache entries
CREATE OR REPLACE FUNCTION cleanup_expired_twitter_cache()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  DELETE FROM twitter_tweets WHERE expires_at < now();
  DELETE FROM twitter_sentiment_summary WHERE expires_at < now();
END;
$$;

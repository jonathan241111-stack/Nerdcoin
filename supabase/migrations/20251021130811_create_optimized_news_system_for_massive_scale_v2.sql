/*
  # Optimize Database Schema for Massive Scale (1000+ Sources)

  ## Overview
  This migration optimizes the database schema to handle millions of news items from 1000+ sources.
  It implements advanced indexing, materialized views, and performance optimizations.

  ## Changes

  ### 1. Add New Columns to crypto_news
  - `source_id` - for faster source filtering
  - `language` - for multilingual content
  - `reliability_score` - source reliability
  - `fetch_duration` - performance tracking
  - `last_updated` - for cache invalidation

  ### 2. Create Indexes
  - Composite indexes for common query patterns
  - GIN indexes for full-text search
  - BRIN indexes for time-series data

  ### 3. Create Materialized Views
  - Latest news by crypto
  - Top sources performance
  - Sentiment trends

  ### 4. Create Supporting Tables
  - `news_sources` - track all 1000+ sources
  - `collection_stats` - monitor collection performance
  - `source_health` - track source uptime and reliability

  ### 5. Security
  - Enable RLS on all new tables
  - Create appropriate policies
*/

-- Add new columns to crypto_news if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'crypto_news' AND column_name = 'source_id'
  ) THEN
    ALTER TABLE crypto_news ADD COLUMN source_id TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'crypto_news' AND column_name = 'language'
  ) THEN
    ALTER TABLE crypto_news ADD COLUMN language TEXT DEFAULT 'en';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'crypto_news' AND column_name = 'reliability_score'
  ) THEN
    ALTER TABLE crypto_news ADD COLUMN reliability_score INTEGER DEFAULT 80;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'crypto_news' AND column_name = 'fetch_duration'
  ) THEN
    ALTER TABLE crypto_news ADD COLUMN fetch_duration INTEGER;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'crypto_news' AND column_name = 'last_updated'
  ) THEN
    ALTER TABLE crypto_news ADD COLUMN last_updated TIMESTAMPTZ DEFAULT NOW();
  END IF;
END $$;

-- Create news_sources table to track all 1000+ sources
CREATE TABLE IF NOT EXISTS news_sources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('rss', 'api', 'scrape', 'exchange')),
  category TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  update_interval INTEGER NOT NULL DEFAULT 300,
  priority INTEGER NOT NULL DEFAULT 5 CHECK (priority >= 1 AND priority <= 10),
  reliability INTEGER NOT NULL DEFAULT 80 CHECK (reliability >= 0 AND reliability <= 100),
  is_active BOOLEAN DEFAULT TRUE,
  last_fetch_at TIMESTAMPTZ,
  last_fetch_success BOOLEAN,
  total_fetches INTEGER DEFAULT 0,
  successful_fetches INTEGER DEFAULT 0,
  failed_fetches INTEGER DEFAULT 0,
  total_items_collected INTEGER DEFAULT 0,
  average_fetch_duration INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on news_sources
ALTER TABLE news_sources ENABLE ROW LEVEL SECURITY;

-- Create policies for news_sources
CREATE POLICY "Anyone can view news sources"
  ON news_sources FOR SELECT
  TO public
  USING (true);

CREATE POLICY "System can insert news sources"
  ON news_sources FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "System can update news sources"
  ON news_sources FOR UPDATE
  TO public
  USING (true);

-- Create collection_stats table for monitoring
CREATE TABLE IF NOT EXISTS collection_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_started_at TIMESTAMPTZ NOT NULL,
  collection_ended_at TIMESTAMPTZ,
  duration_ms INTEGER,
  total_sources INTEGER DEFAULT 0,
  successful_sources INTEGER DEFAULT 0,
  failed_sources INTEGER DEFAULT 0,
  total_items_collected INTEGER DEFAULT 0,
  items_per_second NUMERIC(10, 2),
  worker_pool_size INTEGER DEFAULT 50,
  filters_applied JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on collection_stats
ALTER TABLE collection_stats ENABLE ROW LEVEL SECURITY;

-- Create policies for collection_stats
CREATE POLICY "Anyone can view collection stats"
  ON collection_stats FOR SELECT
  TO public
  USING (true);

CREATE POLICY "System can insert collection stats"
  ON collection_stats FOR INSERT
  TO public
  WITH CHECK (true);

-- Create source_health table for circuit breaker pattern
CREATE TABLE IF NOT EXISTS source_health (
  source_id TEXT PRIMARY KEY REFERENCES news_sources(id) ON DELETE CASCADE,
  consecutive_failures INTEGER DEFAULT 0,
  last_failure_at TIMESTAMPTZ,
  is_circuit_open BOOLEAN DEFAULT FALSE,
  circuit_opened_at TIMESTAMPTZ,
  last_success_at TIMESTAMPTZ,
  uptime_percentage NUMERIC(5, 2) DEFAULT 100.00,
  average_response_time INTEGER,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on source_health
ALTER TABLE source_health ENABLE ROW LEVEL SECURITY;

-- Create policies for source_health
CREATE POLICY "Anyone can view source health"
  ON source_health FOR SELECT
  TO public
  USING (true);

CREATE POLICY "System can manage source health"
  ON source_health FOR ALL
  TO public
  USING (true);

-- Create indexes for crypto_news

-- Composite index for common query pattern: recent news by crypto and sentiment
CREATE INDEX IF NOT EXISTS idx_news_crypto_published_sentiment
  ON crypto_news(crypto_symbol, published_at DESC, sentiment);

-- Index for category and impact filtering
CREATE INDEX IF NOT EXISTS idx_news_category_impact
  ON crypto_news(category, impact_score DESC, published_at DESC);

-- Index for source filtering
CREATE INDEX IF NOT EXISTS idx_news_source_published
  ON crypto_news(source_id, published_at DESC);

-- Index for language filtering
CREATE INDEX IF NOT EXISTS idx_news_language_published
  ON crypto_news(language, published_at DESC, impact_score DESC);

-- GIN index for full-text search on title and description
CREATE INDEX IF NOT EXISTS idx_news_fulltext
  ON crypto_news USING GIN(to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- Index for URL uniqueness (fast duplicate checking)
CREATE UNIQUE INDEX IF NOT EXISTS idx_news_url_unique
  ON crypto_news(url);

-- BRIN index for time-series queries (very efficient for large tables)
CREATE INDEX IF NOT EXISTS idx_news_published_brin
  ON crypto_news USING BRIN(published_at);

-- Create indexes for news_sources
CREATE INDEX IF NOT EXISTS idx_sources_priority_active
  ON news_sources(priority DESC, is_active)
  WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_sources_category_language
  ON news_sources(category, language, priority DESC)
  WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_sources_reliability
  ON news_sources(reliability DESC, priority DESC)
  WHERE is_active = TRUE;

-- Create indexes for collection_stats
CREATE INDEX IF NOT EXISTS idx_collection_stats_started
  ON collection_stats(collection_started_at DESC);

-- Create indexes for source_health
CREATE INDEX IF NOT EXISTS idx_source_health_circuit
  ON source_health(is_circuit_open, uptime_percentage DESC);

-- Create materialized view for latest news by crypto (refreshed hourly)
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_latest_news_by_crypto AS
SELECT
  crypto_symbol,
  COUNT(*) as news_count,
  AVG(impact_score) as avg_impact_score,
  SUM(CASE WHEN sentiment = 'positive' THEN 1 ELSE 0 END) as positive_count,
  SUM(CASE WHEN sentiment = 'negative' THEN 1 ELSE 0 END) as negative_count,
  SUM(CASE WHEN sentiment = 'neutral' THEN 1 ELSE 0 END) as neutral_count,
  MAX(published_at) as latest_news_at,
  ARRAY_AGG(DISTINCT source ORDER BY source) as sources
FROM crypto_news
WHERE published_at > CURRENT_TIMESTAMP - INTERVAL '24 hours'
GROUP BY crypto_symbol;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_latest_news_crypto ON mv_latest_news_by_crypto(crypto_symbol);

-- Create materialized view for top performing sources
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_top_sources_performance AS
SELECT
  ns.id,
  ns.name,
  ns.category,
  ns.language,
  ns.priority,
  ns.reliability,
  ns.total_fetches,
  ns.successful_fetches,
  ns.failed_fetches,
  CASE
    WHEN ns.total_fetches > 0
    THEN ROUND((ns.successful_fetches::NUMERIC / ns.total_fetches::NUMERIC * 100), 2)
    ELSE 0
  END as success_rate,
  ns.total_items_collected,
  ns.average_fetch_duration,
  ns.last_fetch_at
FROM news_sources ns
WHERE ns.is_active = TRUE
ORDER BY ns.total_items_collected DESC, ns.reliability DESC
LIMIT 100;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_top_sources_id ON mv_top_sources_performance(id);

-- Create materialized view for sentiment trends (last 7 days)
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_sentiment_trends AS
SELECT
  DATE(published_at) as date,
  crypto_symbol,
  sentiment,
  COUNT(*) as count,
  AVG(impact_score) as avg_impact
FROM crypto_news
WHERE published_at > CURRENT_TIMESTAMP - INTERVAL '7 days'
GROUP BY DATE(published_at), crypto_symbol, sentiment
ORDER BY date DESC, crypto_symbol, sentiment;

CREATE INDEX IF NOT EXISTS idx_mv_sentiment_date_crypto ON mv_sentiment_trends(date DESC, crypto_symbol);

-- Create function to refresh all materialized views
CREATE OR REPLACE FUNCTION refresh_news_materialized_views()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_latest_news_by_crypto;
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_top_sources_performance;
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_sentiment_trends;
END;
$$;

-- Create function to update source statistics
CREATE OR REPLACE FUNCTION update_source_stats(
  p_source_id TEXT,
  p_success BOOLEAN,
  p_items_collected INTEGER DEFAULT 0,
  p_fetch_duration INTEGER DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE news_sources
  SET
    total_fetches = total_fetches + 1,
    successful_fetches = successful_fetches + CASE WHEN p_success THEN 1 ELSE 0 END,
    failed_fetches = failed_fetches + CASE WHEN p_success THEN 0 ELSE 1 END,
    total_items_collected = total_items_collected + COALESCE(p_items_collected, 0),
    average_fetch_duration = CASE
      WHEN p_fetch_duration IS NOT NULL THEN
        COALESCE((average_fetch_duration * total_fetches + p_fetch_duration) / (total_fetches + 1), p_fetch_duration)
      ELSE average_fetch_duration
    END,
    last_fetch_at = CURRENT_TIMESTAMP,
    last_fetch_success = p_success,
    updated_at = CURRENT_TIMESTAMP
  WHERE id = p_source_id;

  -- Update source health
  IF p_success THEN
    INSERT INTO source_health (source_id, consecutive_failures, last_success_at, is_circuit_open, uptime_percentage)
    VALUES (p_source_id, 0, CURRENT_TIMESTAMP, FALSE, 100.00)
    ON CONFLICT (source_id) DO UPDATE SET
      consecutive_failures = 0,
      last_success_at = CURRENT_TIMESTAMP,
      is_circuit_open = FALSE,
      uptime_percentage = LEAST(100, source_health.uptime_percentage + 0.1),
      updated_at = CURRENT_TIMESTAMP;
  ELSE
    INSERT INTO source_health (source_id, consecutive_failures, last_failure_at, is_circuit_open, uptime_percentage)
    VALUES (p_source_id, 1, CURRENT_TIMESTAMP, FALSE, 99.0)
    ON CONFLICT (source_id) DO UPDATE SET
      consecutive_failures = source_health.consecutive_failures + 1,
      last_failure_at = CURRENT_TIMESTAMP,
      is_circuit_open = CASE WHEN source_health.consecutive_failures + 1 >= 3 THEN TRUE ELSE FALSE END,
      circuit_opened_at = CASE WHEN source_health.consecutive_failures + 1 >= 3 THEN CURRENT_TIMESTAMP ELSE source_health.circuit_opened_at END,
      uptime_percentage = GREATEST(0, source_health.uptime_percentage - 1),
      updated_at = CURRENT_TIMESTAMP;
  END IF;
END;
$$;

-- Create function to cleanup old news (keep only last 90 days)
CREATE OR REPLACE FUNCTION cleanup_old_news()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM crypto_news
  WHERE published_at < CURRENT_TIMESTAMP - INTERVAL '90 days';

  GET DIAGNOSTICS deleted_count = ROW_COUNT;

  RETURN deleted_count;
END;
$$;

-- Create trigger to update last_updated timestamp
CREATE OR REPLACE FUNCTION update_last_updated_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.last_updated = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trigger_update_news_timestamp'
  ) THEN
    CREATE TRIGGER trigger_update_news_timestamp
      BEFORE UPDATE ON crypto_news
      FOR EACH ROW
      EXECUTE FUNCTION update_last_updated_timestamp();
  END IF;
END $$;

-- Create trigger to update news_sources updated_at
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trigger_update_sources_timestamp'
  ) THEN
    CREATE TRIGGER trigger_update_sources_timestamp
      BEFORE UPDATE ON news_sources
      FOR EACH ROW
      EXECUTE FUNCTION update_last_updated_timestamp();
  END IF;
END $$;

-- Grant necessary permissions
GRANT SELECT ON mv_latest_news_by_crypto TO public;
GRANT SELECT ON mv_top_sources_performance TO public;
GRANT SELECT ON mv_sentiment_trends TO public;
GRANT EXECUTE ON FUNCTION refresh_news_materialized_views() TO public;
GRANT EXECUTE ON FUNCTION update_source_stats(TEXT, BOOLEAN, INTEGER, INTEGER) TO public;
GRANT EXECUTE ON FUNCTION cleanup_old_news() TO public;

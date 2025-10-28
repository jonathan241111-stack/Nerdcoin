/*
  # Add Language Support to User Preferences

  1. Changes
    - Add `language` column to `user_crypto_preferences` table to store user's preferred language
    - Set default language to 'en' (English)
    - Column accepts language codes: 'en', 'nl', 'de', 'es', 'fr'
  
  2. Details
    - Users can now store their preferred language for the application interface
    - Language preference is synced with their account and persists across devices
    - Non-authenticated users can still use language preference via localStorage
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_crypto_preferences' AND column_name = 'language'
  ) THEN
    ALTER TABLE user_crypto_preferences 
    ADD COLUMN language text DEFAULT 'en';
    
    ALTER TABLE user_crypto_preferences
    ADD CONSTRAINT language_check CHECK (language IN ('en', 'nl', 'de', 'es', 'fr'));
  END IF;
END $$;

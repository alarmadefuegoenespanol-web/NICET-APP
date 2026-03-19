/*
  # Add last_device column to profiles table

  ## Changes
  - Add `last_device` column to `profiles` table
    - Type: text
    - Nullable: yes
    - Purpose: Store the device or browser used when a user logs in
  
  ## Notes
  - This column will help track user login activity and device information
  - No default value is set, allowing it to be populated on first login
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'last_device'
  ) THEN
    ALTER TABLE profiles ADD COLUMN last_device text;
  END IF;
END $$;
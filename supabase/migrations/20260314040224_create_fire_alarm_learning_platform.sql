/*
  # Fire Alarm Learning Platform Database Schema

  ## Overview
  Complete database schema for "Alarma de Fuego en Español" - a bilingual NICET Fire Alarm Systems Level I exam preparation platform.

  ## New Tables
  
  ### 1. `profiles`
  Extends auth.users with additional user information
  - `id` (uuid, primary key) - References auth.users
  - `email` (text) - User email
  - `full_name` (text) - User's full name
  - `preferred_language` (text) - 'en' or 'es'
  - `total_xp` (integer) - Total experience points earned
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `subscriptions`
  Manages user subscriptions and payment status
  - `id` (uuid, primary key)
  - `user_id` (uuid) - References profiles
  - `stripe_customer_id` (text) - Stripe customer identifier
  - `stripe_subscription_id` (text) - Stripe subscription identifier
  - `status` (text) - 'active', 'expired', 'cancelled'
  - `start_date` (timestamptz) - Subscription start date
  - `end_date` (timestamptz) - Subscription end date (4 months from start)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `levels`
  Learning levels/modules
  - `id` (integer, primary key)
  - `level_number` (integer) - 1-7
  - `title_en` (text) - English title
  - `title_es` (text) - Spanish title
  - `description_en` (text) - English description
  - `description_es` (text) - Spanish description
  - `required_xp` (integer) - XP needed to unlock
  - `order_index` (integer) - Display order

  ### 4. `questions`
  Multiple choice questions for each level
  - `id` (uuid, primary key)
  - `level_id` (integer) - References levels
  - `question_en` (text) - Question in English
  - `question_es` (text) - Question in Spanish
  - `option_a_en` (text) - Option A in English
  - `option_a_es` (text) - Option A in Spanish
  - `option_b_en` (text) - Option B in English
  - `option_b_es` (text) - Option B in Spanish
  - `option_c_en` (text) - Option C in English
  - `option_c_es` (text) - Option C in Spanish
  - `option_d_en` (text) - Option D in English
  - `option_d_es` (text) - Option D in Spanish
  - `correct_answer` (text) - 'A', 'B', 'C', or 'D'
  - `explanation_en` (text) - Explanation in English
  - `explanation_es` (text) - Explanation in Spanish
  - `created_at` (timestamptz)

  ### 5. `user_progress`
  Tracks user progress through levels
  - `id` (uuid, primary key)
  - `user_id` (uuid) - References profiles
  - `level_id` (integer) - References levels
  - `is_unlocked` (boolean) - Whether level is accessible
  - `is_completed` (boolean) - Whether level is completed
  - `questions_answered` (integer) - Number of questions answered
  - `correct_answers` (integer) - Number of correct answers
  - `xp_earned` (integer) - XP earned in this level
  - `last_studied` (timestamptz) - Last study session
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 6. `user_answers`
  Records individual question attempts
  - `id` (uuid, primary key)
  - `user_id` (uuid) - References profiles
  - `question_id` (uuid) - References questions
  - `selected_answer` (text) - User's selected answer
  - `is_correct` (boolean) - Whether answer was correct
  - `mode` (text) - 'study' or 'exam'
  - `answered_at` (timestamptz)

  ### 7. `exam_sessions`
  Tracks exam simulator sessions
  - `id` (uuid, primary key)
  - `user_id` (uuid) - References profiles
  - `total_questions` (integer) - Total questions in exam (75)
  - `correct_answers` (integer) - Number of correct answers
  - `score_percentage` (numeric) - Final score as percentage
  - `time_taken_seconds` (integer) - Time taken to complete
  - `completed_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Users can only access their own data
  - Questions and levels are publicly readable for authenticated users
  - Profiles are readable by owner only
  - Subscriptions are readable and updatable by owner only
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  preferred_language text DEFAULT 'en' CHECK (preferred_language IN ('en', 'es')),
  total_xp integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
  start_date timestamptz DEFAULT now(),
  end_date timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own subscriptions"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subscriptions"
  ON subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subscriptions"
  ON subscriptions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create levels table
CREATE TABLE IF NOT EXISTS levels (
  id integer PRIMARY KEY,
  level_number integer UNIQUE NOT NULL,
  title_en text NOT NULL,
  title_es text NOT NULL,
  description_en text NOT NULL,
  description_es text NOT NULL,
  required_xp integer DEFAULT 0,
  order_index integer NOT NULL
);

ALTER TABLE levels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read levels"
  ON levels FOR SELECT
  TO authenticated
  USING (true);

-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  level_id integer REFERENCES levels(id) NOT NULL,
  question_en text NOT NULL,
  question_es text NOT NULL,
  option_a_en text NOT NULL,
  option_a_es text NOT NULL,
  option_b_en text NOT NULL,
  option_b_es text NOT NULL,
  option_c_en text NOT NULL,
  option_c_es text NOT NULL,
  option_d_en text NOT NULL,
  option_d_es text NOT NULL,
  correct_answer text NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
  explanation_en text NOT NULL,
  explanation_es text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read questions"
  ON questions FOR SELECT
  TO authenticated
  USING (true);

-- Create user_progress table
CREATE TABLE IF NOT EXISTS user_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  level_id integer REFERENCES levels(id) NOT NULL,
  is_unlocked boolean DEFAULT false,
  is_completed boolean DEFAULT false,
  questions_answered integer DEFAULT 0,
  correct_answers integer DEFAULT 0,
  xp_earned integer DEFAULT 0,
  last_studied timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, level_id)
);

ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own progress"
  ON user_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress"
  ON user_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own progress"
  ON user_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create user_answers table
CREATE TABLE IF NOT EXISTS user_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  question_id uuid REFERENCES questions(id) NOT NULL,
  selected_answer text NOT NULL CHECK (selected_answer IN ('A', 'B', 'C', 'D')),
  is_correct boolean NOT NULL,
  mode text NOT NULL CHECK (mode IN ('study', 'exam')),
  answered_at timestamptz DEFAULT now()
);

ALTER TABLE user_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own answers"
  ON user_answers FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own answers"
  ON user_answers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create exam_sessions table
CREATE TABLE IF NOT EXISTS exam_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  total_questions integer DEFAULT 75,
  correct_answers integer NOT NULL,
  score_percentage numeric(5,2) NOT NULL,
  time_taken_seconds integer NOT NULL,
  completed_at timestamptz DEFAULT now()
);

ALTER TABLE exam_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own exam sessions"
  ON exam_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own exam sessions"
  ON exam_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Insert the 7 learning levels
INSERT INTO levels (id, level_number, title_en, title_es, description_en, description_es, required_xp, order_index)
VALUES 
  (1, 1, 'Fire Alarm Fundamentals', 'Fundamentos de Alarma de Incendios', 'Learn the basic concepts and terminology of fire alarm systems', 'Aprende los conceptos básicos y terminología de los sistemas de alarma de incendios', 0, 1),
  (2, 2, 'Fire Alarm Devices', 'Dispositivos de Alarma de Incendios', 'Understand different types of fire alarm devices and their functions', 'Comprende los diferentes tipos de dispositivos de alarma de incendios y sus funciones', 100, 2),
  (3, 3, 'Smoke and Heat Detectors', 'Detectores de Humo y Calor', 'Master the principles of smoke and heat detection technology', 'Domina los principios de la tecnología de detección de humo y calor', 200, 3),
  (4, 4, 'Fire Alarm Control Panels', 'Paneles de Control de Alarma de Incendios', 'Learn about control panel operations and configurations', 'Aprende sobre las operaciones y configuraciones de los paneles de control', 300, 4),
  (5, 5, 'Wiring and Circuits', 'Cableado y Circuitos', 'Understand fire alarm system wiring and circuit types', 'Comprende el cableado de sistemas de alarma de incendios y tipos de circuitos', 400, 5),
  (6, 6, 'NFPA 72 Basics', 'Fundamentos de NFPA 72', 'Study the National Fire Alarm and Signaling Code basics', 'Estudia los fundamentos del Código Nacional de Alarmas de Incendio y Señalización', 500, 6),
  (7, 7, 'NICET Practice Exam', 'Examen de Práctica NICET', 'Take practice exams to prepare for NICET Level I certification', 'Realiza exámenes de práctica para prepararte para la certificación NICET Nivel I', 600, 7)
ON CONFLICT (id) DO NOTHING;
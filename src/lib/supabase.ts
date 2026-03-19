import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false
  }
});

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  preferred_language: 'en' | 'es';
  total_xp: number;
  current_streak: number;
  longest_streak: number;
  last_challenge_date: string | null;
  last_device: string | null;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: 'active' | 'expired' | 'cancelled';
  start_date: string;
  end_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Level {
  id: number;
  level_number: number;
  title_en: string;
  title_es: string;
  description_en: string;
  description_es: string;
  required_xp: number;
  order_index: number;
}

export interface Question {
  id: string;
  level_id: number;
  question_en: string;
  question_es: string;
  option_a_en: string;
  option_a_es: string;
  option_b_en: string;
  option_b_es: string;
  option_c_en: string;
  option_c_es: string;
  option_d_en: string;
  option_d_es: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  explanation_en: string;
  explanation_es: string;
  created_at: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  level_id: number;
  is_unlocked: boolean;
  is_completed: boolean;
  questions_answered: number;
  correct_answers: number;
  xp_earned: number;
  last_studied: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserAnswer {
  id: string;
  user_id: string;
  question_id: string;
  selected_answer: 'A' | 'B' | 'C' | 'D';
  is_correct: boolean;
  mode: 'study' | 'exam';
  answered_at: string;
}

export interface ExamSession {
  id: string;
  user_id: string;
  total_questions: number;
  correct_answers: number;
  score_percentage: number;
  time_taken_seconds: number;
  completed_at: string;
}

export interface DailyChallenge {
  id: string;
  user_id: string;
  challenge_date: string;
  questions_answered: number;
  correct_answers: number;
  xp_earned: number;
  completed_at: string | null;
  created_at: string;
}
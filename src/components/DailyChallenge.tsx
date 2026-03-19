import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase, Question } from '../lib/supabase';
import { Flame, X, CheckCircle, XCircle, Award } from 'lucide-react';

interface DailyChallengeProps {
  onBack: () => void;
  onComplete: () => void;
}

export default function DailyChallenge({ onBack, onComplete }: DailyChallengeProps) {
  const { profile } = useAuth();
  const { t, language } = useLanguage();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answers, setAnswers] = useState<{ question: Question; answer: string; correct: boolean }[]>([]);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    loadChallengeQuestions();
  }, []);

  const loadChallengeQuestions = async () => {
    try {
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .limit(100);

      if (error) throw error;

      if (data && data.length > 0) {
        const shuffled = [...data].sort(() => Math.random() - 0.5);
        const selected = shuffled.slice(0, 5);
        setQuestions(selected);
      }
    } catch (error) {
      console.error('Error loading challenge questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answer: string) => {
    if (showExplanation) return;
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = () => {
    if (!selectedAnswer || !profile) return;

    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedAnswer === currentQuestion.correct_answer;

    setAnswers([...answers, {
      question: currentQuestion,
      answer: selectedAnswer,
      correct: isCorrect
    }]);

    setShowExplanation(true);
  };

  const handleNextQuestion = async () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      await completeChallenge();
    }
  };

  const completeChallenge = async () => {
    if (!profile || completing) return;

    setCompleting(true);

    try {
      const correctCount = answers.filter(a => a.correct).length;
      const today = new Date().toISOString().split('T')[0];
      const xpEarned = 20;

      await supabase
        .from('daily_challenges')
        .insert({
          user_id: profile.id,
          challenge_date: today,
          questions_answered: 5,
          correct_answers: correctCount,
          xp_earned: xpEarned,
          completed_at: new Date().toISOString(),
        });

      let newStreak = 1;
      const lastChallengeDate = profile.last_challenge_date
        ? new Date(profile.last_challenge_date)
        : null;

      if (lastChallengeDate) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (profile.last_challenge_date === yesterdayStr) {
          newStreak = (profile.current_streak || 0) + 1;
        }
      }

      const longestStreak = Math.max(newStreak, profile.longest_streak || 0);

      await supabase
        .from('profiles')
        .update({
          total_xp: (profile.total_xp || 0) + xpEarned,
          current_streak: newStreak,
          longest_streak: longestStreak,
          last_challenge_date: today,
        })
        .eq('id', profile.id);

      onComplete();
    } catch (error) {
      console.error('Error completing challenge:', error);
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Flame className="w-16 h-16 text-orange-600 animate-pulse mx-auto mb-4" />
          <p className="text-gray-600">{t('loading')}...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">
            {language === 'en' ? 'No questions available' : 'No hay preguntas disponibles'}
          </p>
          <button
            onClick={onBack}
            className="mt-4 px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            {t('back')}
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  const questionText = language === 'en' ? currentQuestion.question_en : currentQuestion.question_es;
  const options = [
    { key: 'A', text: language === 'en' ? currentQuestion.option_a_en : currentQuestion.option_a_es },
    { key: 'B', text: language === 'en' ? currentQuestion.option_b_en : currentQuestion.option_b_es },
    { key: 'C', text: language === 'en' ? currentQuestion.option_c_en : currentQuestion.option_c_es },
    { key: 'D', text: language === 'en' ? currentQuestion.option_d_en : currentQuestion.option_d_es },
  ];
  const explanation = language === 'en' ? currentQuestion.explanation_en : currentQuestion.explanation_es;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <Flame className="w-8 h-8 text-orange-600" />
              <h1 className="text-xl font-bold text-gray-900">
                {language === 'en' ? 'Daily Challenge' : 'Desafío Diario'}
              </h1>
            </div>
            <button
              onClick={onBack}
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">
              {language === 'en' ? 'Question' : 'Pregunta'} {currentQuestionIndex + 1} / {questions.length}
            </span>
            <span className="text-sm font-medium text-orange-600">
              {language === 'en' ? '20 XP Reward' : '20 XP de Recompensa'}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">{questionText}</h2>

          <div className="space-y-3">
            {options.map((option) => {
              const isSelected = selectedAnswer === option.key;
              const isCorrect = option.key === currentQuestion.correct_answer;
              const showCorrect = showExplanation && isCorrect;
              const showIncorrect = showExplanation && isSelected && !isCorrect;

              return (
                <button
                  key={option.key}
                  onClick={() => handleAnswerSelect(option.key)}
                  disabled={showExplanation}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    showCorrect
                      ? 'border-green-500 bg-green-50'
                      : showIncorrect
                      ? 'border-red-500 bg-red-50'
                      : isSelected
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-orange-300 bg-white'
                  } ${showExplanation ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                        showCorrect
                          ? 'bg-green-500 text-white'
                          : showIncorrect
                          ? 'bg-red-500 text-white'
                          : isSelected
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {option.key}
                      </span>
                      <span className="text-gray-900">{option.text}</span>
                    </div>
                    {showCorrect && <CheckCircle className="w-6 h-6 text-green-500" />}
                    {showIncorrect && <XCircle className="w-6 h-6 text-red-500" />}
                  </div>
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">
                {language === 'en' ? 'Explanation' : 'Explicación'}
              </h3>
              <p className="text-blue-800">{explanation}</p>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          {!showExplanation ? (
            <button
              onClick={handleSubmitAnswer}
              disabled={!selectedAnswer}
              className="px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            >
              {language === 'en' ? 'Submit Answer' : 'Enviar Respuesta'}
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              disabled={completing}
              className="px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            >
              {completing
                ? (language === 'en' ? 'Completing...' : 'Completando...')
                : currentQuestionIndex < questions.length - 1
                ? (language === 'en' ? 'Next Question' : 'Siguiente Pregunta')
                : (language === 'en' ? 'Complete Challenge' : 'Completar Desafío')}
            </button>
          )}
        </div>

        {showExplanation && currentQuestionIndex === questions.length - 1 && (
          <div className="mt-6 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-6 text-white text-center">
            <Award className="w-12 h-12 mx-auto mb-3" />
            <h3 className="text-xl font-bold mb-2">
              {language === 'en' ? 'Almost Done!' : '¡Casi Terminas!'}
            </h3>
            <p className="text-orange-100">
              {language === 'en'
                ? 'Complete the challenge to earn 20 XP and increase your streak!'
                : '¡Completa el desafío para ganar 20 XP y aumentar tu racha!'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

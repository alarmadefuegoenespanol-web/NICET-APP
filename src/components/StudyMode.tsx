import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase, Question, Level } from '../lib/supabase';
import { ArrowLeft, CheckCircle, XCircle, Award } from 'lucide-react';

interface StudyModeProps {
  levelId: number;
  onBack: () => void;
}

export default function StudyMode({ levelId, onBack }: StudyModeProps) {
  const { profile, refreshProfile } = useAuth();
  const { t, language } = useLanguage();
  const [level, setLevel] = useState<Level | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    loadLevelAndQuestions();
  }, [levelId]);

  const loadLevelAndQuestions = async () => {
    try {
      const { data: levelData } = await supabase
        .from('levels')
        .select('*')
        .eq('id', levelId)
        .single();

      const { data: questionsData } = await supabase
        .from('questions')
        .select('*')
        .eq('level_id', levelId);

      if (levelData) setLevel(levelData);
      if (questionsData) {
        const shuffled = [...questionsData].sort(() => Math.random() - 0.5);
        setQuestions(shuffled);
      }
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = async (answer: string) => {
    if (showExplanation || !profile) return;

    setSelectedAnswer(answer);
    setShowExplanation(true);

    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = answer === currentQuestion.correct_answer;

    setStats((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));

    await supabase.from('user_answers').insert({
      user_id: profile.id,
      question_id: currentQuestion.id,
      selected_answer: answer,
      is_correct: isCorrect,
      mode: 'study',
    });

    const xpEarned = isCorrect ? 10 : 5;

    const { data: progressData } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', profile.id)
      .eq('level_id', levelId)
      .maybeSingle();

    if (progressData) {
      await supabase
        .from('user_progress')
        .update({
          questions_answered: progressData.questions_answered + 1,
          correct_answers: progressData.correct_answers + (isCorrect ? 1 : 0),
          xp_earned: progressData.xp_earned + xpEarned,
          last_studied: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', progressData.id);
    } else {
      await supabase.from('user_progress').insert({
        user_id: profile.id,
        level_id: levelId,
        is_unlocked: true,
        questions_answered: 1,
        correct_answers: isCorrect ? 1 : 0,
        xp_earned: xpEarned,
        last_studied: new Date().toISOString(),
      });
    }

    await supabase
      .from('profiles')
      .update({
        total_xp: (profile.total_xp || 0) + xpEarned,
        updated_at: new Date().toISOString(),
      })
      .eq('id', profile.id);

    await refreshProfile();

    const nextLevelId = levelId + 1;
    if (nextLevelId <= 7) {
      const { data: nextProgress } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', profile.id)
        .eq('level_id', nextLevelId)
        .maybeSingle();

      if (!nextProgress) {
        const { data: nextLevel } = await supabase
          .from('levels')
          .select('required_xp')
          .eq('id', nextLevelId)
          .single();

        if (nextLevel && (profile.total_xp + xpEarned) >= nextLevel.required_xp) {
          await supabase.from('user_progress').insert({
            user_id: profile.id,
            level_id: nextLevelId,
            is_unlocked: true,
          });
        }
      }
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      onBack();
    }
  };

  if (loading || !level) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">{t('loading')}...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 p-4">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center text-gray-700 hover:text-orange-600 mb-6"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            {t('backToDashboard')}
          </button>
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <p className="text-gray-600">No questions available for this level yet.</p>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const question = language === 'en' ? currentQuestion.question_en : currentQuestion.question_es;
  const options = [
    { value: 'A', text: language === 'en' ? currentQuestion.option_a_en : currentQuestion.option_a_es },
    { value: 'B', text: language === 'en' ? currentQuestion.option_b_en : currentQuestion.option_b_es },
    { value: 'C', text: language === 'en' ? currentQuestion.option_c_en : currentQuestion.option_c_es },
    { value: 'D', text: language === 'en' ? currentQuestion.option_d_en : currentQuestion.option_d_es },
  ];
  const explanation = language === 'en' ? currentQuestion.explanation_en : currentQuestion.explanation_es;
  const levelTitle = language === 'en' ? level.title_en : level.title_es;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center text-gray-700 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            {t('backToDashboard')}
          </button>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600">
              {currentQuestionIndex + 1} / {questions.length}
            </div>
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow">
              <Award className="w-5 h-5 text-orange-600" />
              <span className="font-semibold text-gray-800">
                {stats.correct}/{stats.total}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <div className="mb-6">
            <div className="inline-block bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium mb-4">
              {levelTitle}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{question}</h2>
          </div>

          <div className="space-y-3">
            {options.map((option) => {
              let buttonClass = 'w-full text-left p-4 rounded-lg border-2 transition-all ';

              if (showExplanation) {
                if (option.value === currentQuestion.correct_answer) {
                  buttonClass += 'border-green-500 bg-green-50 ';
                } else if (option.value === selectedAnswer) {
                  buttonClass += 'border-red-500 bg-red-50 ';
                } else {
                  buttonClass += 'border-gray-200 bg-gray-50 ';
                }
              } else if (selectedAnswer === option.value) {
                buttonClass += 'border-orange-500 bg-orange-50 ';
              } else {
                buttonClass += 'border-gray-300 hover:border-orange-400 hover:bg-orange-50 ';
              }

              return (
                <button
                  key={option.value}
                  onClick={() => handleAnswerSelect(option.value)}
                  disabled={showExplanation}
                  className={buttonClass}
                >
                  <div className="flex items-center">
                    <span className="font-semibold text-gray-700 mr-3">{option.value}.</span>
                    <span className="text-gray-800">{option.text}</span>
                    {showExplanation && option.value === currentQuestion.correct_answer && (
                      <CheckCircle className="w-5 h-5 text-green-600 ml-auto" />
                    )}
                    {showExplanation && option.value === selectedAnswer && option.value !== currentQuestion.correct_answer && (
                      <XCircle className="w-5 h-5 text-red-600 ml-auto" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <div className={`mt-6 p-4 rounded-lg ${
              selectedAnswer === currentQuestion.correct_answer
                ? 'bg-green-50 border-2 border-green-200'
                : 'bg-blue-50 border-2 border-blue-200'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                {selectedAnswer === currentQuestion.correct_answer ? (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="font-semibold text-green-800">{t('correct')}</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-orange-600" />
                    <span className="font-semibold text-orange-800">{t('incorrect')}</span>
                  </>
                )}
              </div>
              <p className="text-gray-700">
                <strong>{t('explanation')}:</strong> {explanation}
              </p>
            </div>
          )}

          {showExplanation && (
            <button
              onClick={handleNext}
              className="w-full mt-6 bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors"
            >
              {currentQuestionIndex < questions.length - 1 ? t('nextQuestion') : t('backToDashboard')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

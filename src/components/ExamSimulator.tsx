import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase, Question } from '../lib/supabase';
import { ArrowLeft, Clock, CheckCircle, Trophy, AlertCircle } from 'lucide-react';

interface ExamSimulatorProps {
  onBack: () => void;
}

export default function ExamSimulator({ onBack }: ExamSimulatorProps) {
  const { profile } = useAuth();
  const { t, language } = useLanguage();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [loading, setLoading] = useState(true);
  const [examStartTime, setExamStartTime] = useState<number>(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [results, setResults] = useState<{ correct: number; total: number; percentage: number } | null>(null);
  const EXAM_TIME_LIMIT = 110 * 60;

  useEffect(() => {
    loadExamQuestions();
  }, []);

  useEffect(() => {
    if (!isFinished) {
      const timer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - examStartTime) / 1000);
        setElapsedTime(elapsed);

        if (elapsed >= EXAM_TIME_LIMIT) {
          handleFinish();
        }
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [examStartTime, isFinished]);

  const loadExamQuestions = async () => {
    try {
      const { data: allQuestions } = await supabase
        .from('questions')
        .select('*')
        .in('level_id', [1, 2, 3, 4, 5, 6, 7]);

      if (allQuestions) {
        const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);
        const examQuestions = shuffled.slice(0, 85);
        setQuestions(examQuestions);
      }
    } catch (error) {
      console.error('Error loading exam questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answer: string) => {
    setAnswers({ ...answers, [currentQuestionIndex]: answer });
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleFinish = async () => {
    if (!profile) return;

    let correctCount = 0;
    const answeredQuestions = Object.keys(answers).length;

    for (let i = 0; i < questions.length; i++) {
      const userAnswer = answers[i];
      if (userAnswer === questions[i].correct_answer) {
        correctCount++;
      }

      if (userAnswer) {
        await supabase.from('user_answers').insert({
          user_id: profile.id,
          question_id: questions[i].id,
          selected_answer: userAnswer,
          is_correct: userAnswer === questions[i].correct_answer,
          mode: 'exam',
        });
      }
    }

    const percentage = (correctCount / questions.length) * 100;
    const timeTaken = Math.floor((Date.now() - examStartTime) / 1000);

    await supabase.from('exam_sessions').insert({
      user_id: profile.id,
      total_questions: questions.length,
      correct_answers: correctCount,
      score_percentage: percentage,
      time_taken_seconds: timeTaken,
    });

    setResults({
      correct: correctCount,
      total: questions.length,
      percentage,
    });
    setIsFinished(true);
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">{t('loading')}...</p>
      </div>
    );
  }

  if (questions.length < 85) {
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
            <p className="text-gray-600">Not enough questions available for a full exam. Need at least 85 questions.</p>
          </div>
        </div>
      </div>
    );
  }

  if (isFinished && results) {
    const passed = results.percentage >= 70;
    const incorrectCount = results.total - results.correct;

    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-center mb-8">
              <Trophy className={`w-20 h-20 mx-auto mb-4 ${passed ? 'text-green-600' : 'text-orange-600'}`} />
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{t('examResults')}</h2>
              <div className={`inline-block px-6 py-3 rounded-lg text-xl font-bold ${
                passed ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
              }`}>
                {passed ? 'PASS' : 'Needs More Study'}
              </div>
              <p className="text-gray-600 mt-4">
                {passed ? 'Congratulations! You passed the exam!' : 'Keep studying and try again. You can do it!'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-blue-50 rounded-lg p-6 text-center">
                <p className="text-sm text-gray-600 mb-2">Final Score</p>
                <p className="text-4xl font-bold text-blue-600">{results.percentage.toFixed(1)}%</p>
              </div>
              <div className="bg-green-50 rounded-lg p-6 text-center">
                <p className="text-sm text-gray-600 mb-2">Correct Answers</p>
                <p className="text-4xl font-bold text-green-600">{results.correct}</p>
              </div>
              <div className="bg-red-50 rounded-lg p-6 text-center">
                <p className="text-sm text-gray-600 mb-2">Incorrect Answers</p>
                <p className="text-4xl font-bold text-red-600">{incorrectCount}</p>
              </div>
              <div className="bg-orange-50 rounded-lg p-6 text-center">
                <p className="text-sm text-gray-600 mb-2">Time Taken</p>
                <p className="text-4xl font-bold text-orange-600">{formatTime(elapsedTime)}</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Total Questions</span>
                <span className="text-sm font-semibold text-gray-900">{results.total}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className={`h-4 rounded-full transition-all ${passed ? 'bg-green-600' : 'bg-orange-600'}`}
                  style={{ width: `${results.percentage}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-600">
                <span>0%</span>
                <span className="font-semibold">Pass: 70%</span>
                <span>100%</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setIsFinished(false);
                  setAnswers({});
                  setCurrentQuestionIndex(0);
                  setExamStartTime(Date.now());
                  setElapsedTime(0);
                  setResults(null);
                  loadExamQuestions();
                }}
                className="flex-1 bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors"
              >
                {t('tryAgain')}
              </button>
              <button
                onClick={onBack}
                className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                {t('backToDashboard')}
              </button>
            </div>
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

  const answeredCount = Object.keys(answers).length;
  const selectedAnswer = answers[currentQuestionIndex];
  const timeRemaining = EXAM_TIME_LIMIT - elapsedTime;
  const isLowTime = timeRemaining <= 600;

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
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg shadow ${
              isLowTime ? 'bg-red-100 animate-pulse' : 'bg-white'
            }`}>
              {isLowTime ? (
                <AlertCircle className="w-5 h-5 text-red-600" />
              ) : (
                <Clock className="w-5 h-5 text-orange-600" />
              )}
              <span className={`font-semibold ${isLowTime ? 'text-red-800' : 'text-gray-800'}`}>
                {formatTime(timeRemaining)}
              </span>
            </div>
            <div className="bg-white px-4 py-2 rounded-lg shadow">
              <span className="text-sm text-gray-600">
                {answeredCount}/{questions.length} {t('questionsAnswered')}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">
                {t('examSimulator')} - Question {currentQuestionIndex + 1} of {questions.length}
              </span>
              {selectedAnswer && (
                <CheckCircle className="w-5 h-5 text-green-600" />
              )}
            </div>
            <h2 className="text-2xl font-bold text-gray-900">{question}</h2>
          </div>

          <div className="space-y-3 mb-6">
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => handleAnswerSelect(option.value)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  selectedAnswer === option.value
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-300 hover:border-orange-400 hover:bg-orange-50'
                }`}
              >
                <div className="flex items-center">
                  <span className="font-semibold text-gray-700 mr-3">{option.value}.</span>
                  <span className="text-gray-800">{option.text}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="flex gap-4">
            <button
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
              className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {currentQuestionIndex < questions.length - 1 ? (
              <button
                onClick={handleNext}
                className="flex-1 px-6 py-3 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-colors"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleFinish}
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                {t('finishExam')}
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Question Navigator</h3>
          <div className="grid grid-cols-10 gap-2">
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`aspect-square rounded-lg font-semibold text-sm transition-all ${
                  index === currentQuestionIndex
                    ? 'bg-orange-600 text-white'
                    : answers[index]
                    ? 'bg-green-100 text-green-800 border-2 border-green-300'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

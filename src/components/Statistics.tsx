import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase, ExamSession, UserProgress } from '../lib/supabase';
import { ArrowLeft, TrendingUp, Award, BookOpen, Target, Calendar } from 'lucide-react';

interface StatisticsProps {
  onBack: () => void;
}

export default function Statistics({ onBack }: StatisticsProps) {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const [examSessions, setExamSessions] = useState<ExamSession[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatistics();
  }, [profile]);

  const loadStatistics = async () => {
    if (!profile) return;

    try {
      const { data: examsData } = await supabase
        .from('exam_sessions')
        .select('*')
        .eq('user_id', profile.id)
        .order('completed_at', { ascending: false });

      const { data: progressData } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', profile.id);

      if (examsData) setExamSessions(examsData);
      if (progressData) setUserProgress(progressData);
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs}s`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const totalQuestionsAnswered = userProgress.reduce((sum, p) => sum + p.questions_answered, 0);
  const totalCorrectAnswers = userProgress.reduce((sum, p) => sum + p.correct_answers, 0);
  const averageScore = totalQuestionsAnswered > 0
    ? ((totalCorrectAnswers / totalQuestionsAnswered) * 100).toFixed(1)
    : 0;
  const completedLevels = userProgress.filter(p => p.is_completed).length;
  const averageExamScore = examSessions.length > 0
    ? (examSessions.reduce((sum, e) => sum + e.score_percentage, 0) / examSessions.length).toFixed(1)
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">{t('loading')}...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 p-4">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center text-gray-700 hover:text-orange-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          {t('backToDashboard')}
        </button>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">{t('statistics')}</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <Award className="w-8 h-8 text-orange-600" />
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-sm text-gray-600 mb-1">{t('totalXP')}</p>
            <p className="text-3xl font-bold text-gray-900">{profile?.total_xp || 0}</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <BookOpen className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-sm text-gray-600 mb-1">{t('questionsAnswered')}</p>
            <p className="text-3xl font-bold text-gray-900">{totalQuestionsAnswered}</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <Target className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-sm text-gray-600 mb-1">{t('averageScore')}</p>
            <p className="text-3xl font-bold text-gray-900">{averageScore}%</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <Award className="w-8 h-8 text-purple-600" />
            </div>
            <p className="text-sm text-gray-600 mb-1">{t('levelsCompleted')}</p>
            <p className="text-3xl font-bold text-gray-900">{completedLevels}/7</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{t('recentExams')}</h2>
            {examSessions.length === 0 ? (
              <p className="text-gray-600 text-center py-8">{t('noExamsYet')}</p>
            ) : (
              <div className="space-y-4">
                {examSessions.slice(0, 5).map((exam) => (
                  <div
                    key={exam.id}
                    className="border-2 border-gray-200 rounded-lg p-4 hover:border-orange-300 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">{formatDate(exam.completed_at)}</span>
                      </div>
                      <span className={`font-bold ${
                        exam.score_percentage >= 70 ? 'text-green-600' : 'text-orange-600'
                      }`}>
                        {exam.score_percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">{t('correctAnswers')}</p>
                        <p className="font-semibold text-gray-900">
                          {exam.correct_answers}/{exam.total_questions}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">{t('timeTaken')}</p>
                        <p className="font-semibold text-gray-900">{formatTime(exam.time_taken_seconds)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{t('levelProgress')}</h2>
            {userProgress.length === 0 ? (
              <p className="text-gray-600 text-center py-8">No progress yet</p>
            ) : (
              <div className="space-y-4">
                {userProgress.map((progress) => (
                  <div key={progress.id} className="border-2 border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-gray-900">
                        {t('level')} {progress.level_id}
                      </span>
                      {progress.is_completed && (
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                          {t('completed')}
                        </span>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>{t('questionsAnswered')}</span>
                        <span className="font-semibold">{progress.questions_answered}</span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>{t('correctAnswers')}</span>
                        <span className="font-semibold">{progress.correct_answers}</span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>XP {t('earned')}</span>
                        <span className="font-semibold text-orange-600">{progress.xp_earned}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div
                          className="bg-orange-600 h-2 rounded-full transition-all"
                          style={{
                            width: `${
                              progress.questions_answered > 0
                                ? (progress.correct_answers / progress.questions_answered) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {examSessions.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Exam Performance Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Total Exams Taken</p>
                <p className="text-4xl font-bold text-gray-900">{examSessions.length}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Average Exam Score</p>
                <p className="text-4xl font-bold text-orange-600">{averageExamScore}%</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Best Score</p>
                <p className="text-4xl font-bold text-green-600">
                  {Math.max(...examSessions.map(e => e.score_percentage)).toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

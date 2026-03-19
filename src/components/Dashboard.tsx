import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase, Level, UserProgress } from '../lib/supabase';
import { Award, BookOpen, Clock, TrendingUp, Lock, CheckCircle, Flame, LogOut, BarChart3, Crown } from 'lucide-react';
import StudyMode from './StudyMode';
import ExamSimulator from './ExamSimulator';
import Statistics from './Statistics';
import UpgradeModal from './UpgradeModal';
import DailyChallenge from './DailyChallenge';
import { isAdmin } from '../lib/admin';

type View = 'dashboard' | 'study' | 'exam' | 'stats' | 'challenge';

interface Subscription {
  id: string;
  status: string;
  end_date: string;
}

export default function Dashboard() {
  const { profile, signOut } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const [levels, setLevels] = useState<Level[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [challengeCompleted, setChallengeCompleted] = useState(false);

  useEffect(() => {
    loadData();
  }, [profile]);

  const loadData = async () => {
    if (!profile) return;

    try {
      const { data: levelsData } = await supabase
        .from('levels')
        .select('*')
        .order('order_index');

      const { data: progressData } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', profile.id);

      const { data: subscriptionData } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', profile.id)
        .eq('status', 'active')
        .single();

      const today = new Date().toISOString().split('T')[0];
      const { data: todayChallenge } = await supabase
        .from('daily_challenges')
        .select('*')
        .eq('user_id', profile.id)
        .eq('challenge_date', today)
        .maybeSingle();

      if (levelsData) setLevels(levelsData);
      if (progressData) setUserProgress(progressData);
      if (subscriptionData) {
        const endDate = new Date(subscriptionData.end_date);
        if (endDate > new Date()) {
          setSubscription(subscriptionData);
        }
      }
      setChallengeCompleted(todayChallenge?.completed_at != null);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLevelProgress = (levelId: number) => {
    return userProgress.find((p) => p.level_id === levelId);
  };

  const isLevelUnlocked = (level: Level) => {
    if (isAdmin(profile?.email)) return true;
    if (level.level_number === 1) return true;
    if (!subscription) return false;
    const progress = getLevelProgress(level.id);
    return progress?.is_unlocked || false;
  };

  const isPremiumRequired = (level: Level) => {
    if (isAdmin(profile?.email)) return false;
    return level.level_number > 1 && !subscription;
  };

  const handleUpgrade = () => {
    window.open('https://buy.stripe.com/9B6eVfcc12WF95n4NldMI00', '_blank');
  };

  const startStudy = (levelId: number) => {
    setSelectedLevel(levelId);
    setCurrentView('study');
  };

  const startExam = () => {
    if (!profile?.is_premium && !isAdmin(profile?.email)) {
      setShowUpgradeModal(true);
      return;
    }
    setCurrentView('exam');
  };

  const startChallenge = () => {
    setCurrentView('challenge');
  };

  const handleChallengeComplete = () => {
    setChallengeCompleted(true);
    setCurrentView('dashboard');
    loadData();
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

  if (currentView === 'study' && selectedLevel) {
    return <StudyMode levelId={selectedLevel} onBack={() => setCurrentView('dashboard')} />;
  }

  if (currentView === 'exam') {
    return <ExamSimulator onBack={() => setCurrentView('dashboard')} />;
  }

  if (currentView === 'stats') {
    return <Statistics onBack={() => setCurrentView('dashboard')} />;
  }

  if (currentView === 'challenge') {
    return <DailyChallenge onBack={() => setCurrentView('dashboard')} onComplete={handleChallengeComplete} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Flame className="w-8 h-8 text-orange-600 mr-2" />
              <span className="text-xl font-bold text-gray-800">{t('appTitle')}</span>
            </div>
            <div className="flex items-center gap-4">
              {!subscription && !isAdmin(profile?.email) && (
                <button
                  onClick={() => setShowUpgradeModal(true)}
                  className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all shadow-md hover:shadow-lg"
                >
                  <Crown className="w-5 h-5" />
                  <span className="font-semibold">
                    {language === 'en' ? 'Upgrade' : 'Actualizar'}
                  </span>
                </button>
              )}
              {isAdmin(profile?.email) && (
                <div className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg shadow-md">
                  <Crown className="w-5 h-5" />
                  <span className="font-semibold">Admin</span>
                </div>
              )}
              <div className="flex items-center gap-2 bg-orange-100 px-4 py-2 rounded-lg">
                <Award className="w-5 h-5 text-orange-600" />
                <span className="font-semibold text-orange-800">{profile?.total_xp || 0} XP</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded ${
                    language === 'en' ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('es')}
                  className={`px-3 py-1 rounded ${
                    language === 'es' ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  ES
                </button>
              </div>
              <button
                onClick={signOut}
                className="flex items-center gap-2 text-gray-700 hover:text-orange-600 transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t('welcome')}, {profile?.full_name || profile?.email}
          </h1>
          <p className="text-gray-600">
            {t('continueStudying')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <button
            onClick={startChallenge}
            disabled={challengeCompleted}
            className={`rounded-xl shadow-md p-6 transition-shadow text-left ${
              challengeCompleted
                ? 'bg-gray-100 cursor-not-allowed opacity-75'
                : 'bg-gradient-to-br from-orange-500 to-red-500 text-white hover:shadow-lg hover:from-orange-600 hover:to-red-600'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <Flame className={`w-8 h-8 ${challengeCompleted ? 'text-gray-400' : 'text-white'}`} />
              {profile && profile.current_streak > 0 && (
                <div className={`flex items-center gap-1 ${challengeCompleted ? 'text-gray-600' : 'text-orange-100'}`}>
                  <Flame className="w-5 h-5" />
                  <span className="text-lg font-bold">{profile.current_streak}</span>
                </div>
              )}
            </div>
            <h3 className={`text-lg font-semibold mb-2 ${challengeCompleted ? 'text-gray-700' : 'text-white'}`}>
              {language === 'en' ? 'Daily Challenge' : 'Desafío Diario'}
            </h3>
            <p className={`text-sm ${challengeCompleted ? 'text-gray-600' : 'text-orange-100'}`}>
              {challengeCompleted
                ? (language === 'en' ? 'Completed today!' : '¡Completado hoy!')
                : (language === 'en' ? '5 questions • 20 XP' : '5 preguntas • 20 XP')}
            </p>
          </button>

          <button
            onClick={() => setCurrentView('stats')}
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow text-left"
          >
            <div className="flex items-center justify-between mb-4">
              <BarChart3 className="w-8 h-8 text-blue-600" />
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('statistics')}</h3>
            <p className="text-sm text-gray-600">{t('yourStats')}</p>
          </button>

          <button
            onClick={startExam}
            className={`rounded-xl shadow-md p-6 transition-shadow text-left ${
              !profile?.is_premium && !isAdmin(profile?.email)
                ? 'bg-gray-100 relative overflow-hidden'
                : 'bg-white hover:shadow-lg'
            }`}
          >
            {!profile?.is_premium && !isAdmin(profile?.email) ? (
              <>
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10" />
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <Lock className="w-8 h-8 text-gray-400" />
                    <Crown className="w-6 h-6 text-orange-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('examSimulator')}</h3>
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-3">
                    <p className="text-sm font-semibold text-orange-800 mb-2 flex items-center gap-2">
                      <Lock className="w-4 h-4" />
                      {language === 'en' ? 'Premium Required' : 'Premium Requerido'}
                    </p>
                    <p className="text-xs text-orange-700 mb-2">
                      {language === 'en'
                        ? 'Unlock the full NICET training system:'
                        : 'Desbloquea el sistema completo NICET:'}
                    </p>
                    <ul className="text-xs text-orange-700 space-y-1">
                      <li className="flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        {language === 'en' ? 'All 8 training levels' : 'Los 8 niveles'}
                      </li>
                      <li className="flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        {language === 'en' ? '340+ practice questions' : '340+ preguntas'}
                      </li>
                      <li className="flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        {language === 'en' ? 'Real exam simulator' : 'Simulador de examen'}
                      </li>
                    </ul>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowUpgradeModal(true);
                    }}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-2 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all text-sm font-semibold"
                  >
                    {language === 'en' ? 'Upgrade to Premium ($49)' : 'Actualizar a Premium ($49)'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <Clock className="w-8 h-8 text-orange-600" />
                  <span className="text-2xl font-bold text-gray-900">85</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('examSimulator')}</h3>
                <p className="text-sm text-gray-600">110 minutes • Random questions from all levels</p>
              </>
            )}
          </button>

          <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl shadow-md p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <Award className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold mb-2">{t('totalXP')}</h3>
            <p className="text-3xl font-bold">{profile?.total_xp || 0}</p>
          </div>
        </div>

        {!isAdmin(profile?.email) && (
          <div className="mb-8">
            {!profile?.is_premium ? (
              <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl shadow-lg p-8 text-white">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-3xl">🔥</span>
                      <h3 className="text-2xl font-bold">
                        {language === 'en' ? 'Upgrade to Premium' : 'Actualizar a Premium'}
                      </h3>
                    </div>
                    <p className="text-orange-100 text-lg mb-6">
                      {language === 'en'
                        ? 'Unlock the full NICET training system'
                        : 'Desbloquea el sistema completo de capacitación NICET'}
                    </p>
                    <ul className="space-y-2 mb-6">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-orange-100" />
                        <span>{language === 'en' ? 'All 8 training levels' : 'Los 8 niveles de capacitación'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-orange-100" />
                        <span>{language === 'en' ? '340+ practice questions' : 'Más de 340 preguntas de práctica'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-orange-100" />
                        <span>{language === 'en' ? 'Real exam simulator' : 'Simulador de examen real'}</span>
                      </li>
                    </ul>
                    <button
                      onClick={handleUpgrade}
                      className="bg-white text-orange-600 px-8 py-3 rounded-lg font-bold text-lg hover:bg-orange-50 transition-colors shadow-md"
                    >
                      {language === 'en' ? 'Upgrade for $49' : 'Actualizar por $49'}
                    </button>
                  </div>
                  <Crown className="w-20 h-20 text-orange-200 ml-4" />
                </div>
              </div>
            ) : (
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg p-8 text-white">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle className="w-8 h-8" />
                      <h3 className="text-2xl font-bold">
                        {language === 'en' ? 'Premium Active' : 'Premium Activo'}
                      </h3>
                    </div>
                    <p className="text-green-100 text-lg mb-6">
                      {language === 'en'
                        ? 'You have full access to the NICET training system'
                        : 'Tienes acceso completo al sistema de capacitación NICET'}
                    </p>
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-100" />
                        <span>{language === 'en' ? 'Level 1–8 unlocked' : 'Niveles 1–8 desbloqueados'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-100" />
                        <span>{language === 'en' ? 'Exam simulator' : 'Simulador de examen'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-100" />
                        <span>{language === 'en' ? 'Full question bank' : 'Banco completo de preguntas'}</span>
                      </li>
                    </ul>
                  </div>
                  <Crown className="w-20 h-20 text-green-200 ml-4" />
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('myProgress')}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {levels.map((level) => {
            const progress = getLevelProgress(level.id);
            const unlocked = isLevelUnlocked(level);
            const premiumRequired = isPremiumRequired(level);
            const title = language === 'en' ? level.title_en : level.title_es;
            const description = language === 'en' ? level.description_en : level.description_es;

            return (
              <div
                key={level.id}
                className={`bg-white rounded-xl shadow-md overflow-hidden transition-all ${
                  unlocked ? 'hover:shadow-lg cursor-pointer' : 'opacity-60'
                }`}
                onClick={() => {
                  if (premiumRequired) {
                    setShowUpgradeModal(true);
                  } else if (unlocked) {
                    startStudy(level.id);
                  }
                }}
              >
                <div className={`h-2 ${progress?.is_completed ? 'bg-green-500' : 'bg-orange-500'}`} />
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        progress?.is_completed
                          ? 'bg-green-100'
                          : unlocked
                          ? 'bg-orange-100'
                          : 'bg-gray-100'
                      }`}>
                        {progress?.is_completed ? (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : unlocked ? (
                          <BookOpen className="w-6 h-6 text-orange-600" />
                        ) : (
                          <Lock className="w-6 h-6 text-gray-400" />
                        )}
                      </div>
                      <div className="ml-4">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {t('level')} {level.level_number}
                        </h3>
                        {!unlocked && (
                          <span className="text-xs text-gray-500">
                            {level.required_xp} XP {t('required')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">{title}</h4>
                  <p className="text-sm text-gray-600 mb-4">{description}</p>
                  {premiumRequired && (
                    <div className="mt-4">
                      <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-2">
                        <p className="text-sm text-orange-800 font-medium">
                          {language === 'en'
                            ? 'Upgrade to Premium to unlock all NICET training levels.'
                            : 'Actualizar a Premium para desbloquear todos los niveles de capacitación NICET.'}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowUpgradeModal(true);
                        }}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 text-white py-2 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all"
                      >
                        <Crown className="w-4 h-4" />
                        <span className="text-sm font-semibold">
                          {language === 'en' ? 'Upgrade Now' : 'Actualizar Ahora'}
                        </span>
                      </button>
                    </div>
                  )}
                  {progress && unlocked && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>{t('progress')}</span>
                        <span>
                          {progress.correct_answers}/{progress.questions_answered}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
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
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {showUpgradeModal && (
        <UpgradeModal
          onClose={() => setShowUpgradeModal(false)}
          onUpgrade={handleUpgrade}
        />
      )}
    </div>
  );
}

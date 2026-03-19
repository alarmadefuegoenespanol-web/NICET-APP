import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';

type Language = 'en' | 'es';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    appTitle: 'Fire Alarm Training',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    signOut: 'Sign Out',
    email: 'Email',
    password: 'Password',
    fullName: 'Full Name',
    confirmPassword: 'Confirm Password',
    alreadyHaveAccount: 'Already have an account?',
    dontHaveAccount: "Don't have an account?",
    dashboard: 'Dashboard',
    myProgress: 'My Progress',
    studyMode: 'Study Mode',
    examSimulator: 'Exam Simulator',
    statistics: 'Statistics',
    totalXP: 'Total XP',
    questionsAnswered: 'Questions Answered',
    averageScore: 'Average Score',
    levelsCompleted: 'Levels Completed',
    startStudying: 'Start Studying',
    startExam: 'Start Exam',
    nextQuestion: 'Next Question',
    submitAnswer: 'Submit Answer',
    correct: 'Correct',
    incorrect: 'Incorrect',
    explanation: 'Explanation',
    level: 'Level',
    locked: 'Locked',
    unlocked: 'Unlocked',
    completed: 'Completed',
    inProgress: 'In Progress',
    examTime: 'Exam Time',
    questionsRemaining: 'Questions Remaining',
    finishExam: 'Finish Exam',
    examResults: 'Exam Results',
    score: 'Score',
    timeTaken: 'Time Taken',
    correctAnswers: 'Correct Answers',
    tryAgain: 'Try Again',
    backToDashboard: 'Back to Dashboard',
    subscribe: 'Subscribe Now',
    subscriptionRequired: 'Subscription Required',
    accessForMonths: 'Get 4 months of full access',
    price: '$49',
    currentSubscription: 'Current Subscription',
    subscriptionActive: 'Active',
    subscriptionExpired: 'Expired',
    expiresOn: 'Expires on',
    loading: 'Loading',
    welcome: 'Welcome',
    continueStudying: 'Continue Studying',
    yourStats: 'Your Statistics',
    recentExams: 'Recent Exams',
    noExamsYet: 'No exams taken yet',
    selectAnswer: 'Select an answer',
    progress: 'Progress',
    settings: 'Settings',
    language: 'Language',
    english: 'English',
    spanish: 'Spanish',
  },
  es: {
    appTitle: 'Alarma de Fuego en Español',
    signIn: 'Iniciar Sesión',
    signUp: 'Registrarse',
    signOut: 'Cerrar Sesión',
    email: 'Correo Electrónico',
    password: 'Contraseña',
    fullName: 'Nombre Completo',
    confirmPassword: 'Confirmar Contraseña',
    alreadyHaveAccount: '¿Ya tienes una cuenta?',
    dontHaveAccount: '¿No tienes una cuenta?',
    dashboard: 'Panel',
    myProgress: 'Mi Progreso',
    studyMode: 'Modo de Estudio',
    examSimulator: 'Simulador de Examen',
    statistics: 'Estadísticas',
    totalXP: 'XP Total',
    questionsAnswered: 'Preguntas Respondidas',
    averageScore: 'Puntuación Promedio',
    levelsCompleted: 'Niveles Completados',
    startStudying: 'Comenzar a Estudiar',
    startExam: 'Comenzar Examen',
    nextQuestion: 'Siguiente Pregunta',
    submitAnswer: 'Enviar Respuesta',
    correct: 'Correcto',
    incorrect: 'Incorrecto',
    explanation: 'Explicación',
    level: 'Nivel',
    locked: 'Bloqueado',
    unlocked: 'Desbloqueado',
    completed: 'Completado',
    inProgress: 'En Progreso',
    examTime: 'Tiempo de Examen',
    questionsRemaining: 'Preguntas Restantes',
    finishExam: 'Finalizar Examen',
    examResults: 'Resultados del Examen',
    score: 'Puntuación',
    timeTaken: 'Tiempo Tomado',
    correctAnswers: 'Respuestas Correctas',
    tryAgain: 'Intentar de Nuevo',
    backToDashboard: 'Volver al Panel',
    subscribe: 'Suscribirse Ahora',
    subscriptionRequired: 'Suscripción Requerida',
    accessForMonths: 'Obtén 4 meses de acceso completo',
    price: '$49',
    currentSubscription: 'Suscripción Actual',
    subscriptionActive: 'Activa',
    subscriptionExpired: 'Expirada',
    expiresOn: 'Expira el',
    loading: 'Cargando',
    welcome: 'Bienvenido',
    continueStudying: 'Continuar Estudiando',
    yourStats: 'Tus Estadísticas',
    recentExams: 'Exámenes Recientes',
    noExamsYet: 'Aún no has tomado exámenes',
    selectAnswer: 'Selecciona una respuesta',
    progress: 'Progreso',
    settings: 'Configuración',
    language: 'Idioma',
    english: 'Inglés',
    spanish: 'Español',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    if (profile?.preferred_language) {
      setLanguageState(profile.preferred_language);
    }
  }, [profile]);

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    if (profile) {
      await supabase
        .from('profiles')
        .update({ preferred_language: lang })
        .eq('id', profile.id);
    }
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.en] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

import { useState } from 'react';
import { Flame, BookOpen, Globe, Trophy, BarChart3, Image, ArrowRight, Check } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onUnlockCourse: () => void;
}

export default function LandingPage({ onGetStarted, onUnlockCourse }: LandingPageProps) {
  const [language, setLanguage] = useState<'en' | 'es'>('en');

  const content = {
    en: {
      title: 'NICET Fire Alarm Level I Exam Preparation',
      subtitle: 'Alarma de Fuego en Español',
      description: 'Master fire alarm systems with our comprehensive bilingual training platform. Pass your NICET Level I certification with confidence.',
      features: 'Features',
      featuresList: [
        { icon: BookOpen, title: '300+ Practice Questions', description: 'Comprehensive coverage of all NICET Level I topics' },
        { icon: Globe, title: 'Bilingual English / Spanish', description: 'Learn in your preferred language with seamless switching' },
        { icon: Trophy, title: 'Duolingo-Style Progress Levels', description: 'Gamified learning with XP points and level progression' },
        { icon: BarChart3, title: 'Real NICET Practice Exam Simulator', description: '75-question timed exams that mirror the real test' },
        { icon: Image, title: 'Installation Diagrams', description: 'Visual guides for understanding fire alarm systems' },
      ],
      startFree: 'Start Free',
      unlockFull: 'Unlock Full Course ($49)',
      access: '4 months of full access',
      whatYouGet: 'What You Get',
      benefits: [
        'Access to all 7 learning levels',
        '300+ bilingual practice questions',
        'Unlimited exam simulations',
        'Detailed progress tracking',
        'Installation diagrams and visual aids',
        'Mobile-optimized for study anywhere',
        'Performance analytics and insights',
        '4 months of unlimited access',
      ],
    },
    es: {
      title: 'Preparación para el Examen NICET Nivel I de Alarma contra Incendios',
      subtitle: 'Alarma de Fuego en Español',
      description: 'Domina los sistemas de alarma contra incendios con nuestra plataforma de capacitación bilingüe integral. Aprueba tu certificación NICET Nivel I con confianza.',
      features: 'Características',
      featuresList: [
        { icon: BookOpen, title: '300+ Preguntas de Práctica', description: 'Cobertura completa de todos los temas NICET Nivel I' },
        { icon: Globe, title: 'Bilingüe Inglés / Español', description: 'Aprende en tu idioma preferido con cambio fluido' },
        { icon: Trophy, title: 'Niveles de Progreso Estilo Duolingo', description: 'Aprendizaje gamificado con puntos XP y progresión de niveles' },
        { icon: BarChart3, title: 'Simulador Real de Examen de Práctica NICET', description: 'Exámenes cronometrados de 75 preguntas que reflejan el examen real' },
        { icon: Image, title: 'Diagramas de Instalación', description: 'Guías visuales para entender sistemas de alarma contra incendios' },
      ],
      startFree: 'Comenzar Gratis',
      unlockFull: 'Desbloquear Curso Completo ($49)',
      access: '4 meses de acceso completo',
      whatYouGet: 'Lo Que Obtienes',
      benefits: [
        'Acceso a los 7 niveles de aprendizaje',
        '300+ preguntas de práctica bilingües',
        'Simulaciones de examen ilimitadas',
        'Seguimiento detallado del progreso',
        'Diagramas de instalación y ayudas visuales',
        'Optimizado para móviles para estudiar en cualquier lugar',
        'Análisis e información de rendimiento',
        '4 meses de acceso ilimitado',
      ],
    },
  };

  const t = content[language];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-orange-100">
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Flame className="w-8 h-8 text-orange-600 mr-2" />
              <span className="text-xl font-bold text-gray-800">NICET Prep</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setLanguage('en')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  language === 'en'
                    ? 'bg-orange-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage('es')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  language === 'es'
                    ? 'bg-orange-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Español
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4 leading-tight">
              {t.title}
            </h1>
            <p className="text-2xl md:text-3xl text-orange-600 font-semibold mb-6">
              {t.subtitle}
            </p>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto mb-12">
              {t.description}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={onGetStarted}
                className="group px-8 py-4 bg-orange-600 text-white text-lg font-semibold rounded-xl hover:bg-orange-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center gap-2"
              >
                {t.startFree}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={onUnlockCourse}
                className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-lg font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                {t.unlockFull}
              </button>
            </div>
            <p className="text-sm text-gray-600 mt-4">{t.access}</p>
          </div>

          <div className="mb-20">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">{t.features}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {t.featuresList.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={index}
                    className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all transform hover:-translate-y-1"
                  >
                    <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-8 h-8 text-orange-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">{t.whatYouGet}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
              {t.benefits.map((benefit, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-1">
                    <Check className="w-4 h-4 text-green-600" />
                  </div>
                  <p className="text-gray-700">{benefit}</p>
                </div>
              ))}
            </div>
            <div className="text-center">
              <div className="inline-block mb-6">
                <div className="text-5xl font-bold text-gray-900">$49</div>
                <p className="text-gray-600">{t.access}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={onGetStarted}
                  className="px-8 py-4 bg-gray-200 text-gray-800 text-lg font-semibold rounded-xl hover:bg-gray-300 transition-all"
                >
                  {t.startFree}
                </button>
                <button
                  onClick={onUnlockCourse}
                  className="px-8 py-4 bg-gradient-to-r from-orange-600 to-red-600 text-white text-lg font-semibold rounded-xl hover:from-orange-700 hover:to-red-700 transition-all shadow-lg hover:shadow-xl"
                >
                  {t.unlockFull}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-gradient-to-r from-orange-600 to-red-600 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              {language === 'en' ? 'Ready to Start Your NICET Journey?' : '¿Listo para Comenzar tu Viaje NICET?'}
            </h2>
            <p className="text-xl text-white/90 mb-8">
              {language === 'en'
                ? 'Join technicians who are preparing for their certification exam.'
                : 'Únete a los técnicos que se están preparando para su examen de certificación.'}
            </p>
            <button
              onClick={onGetStarted}
              className="px-10 py-5 bg-white text-orange-600 text-lg font-bold rounded-xl hover:bg-gray-100 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
            >
              {t.startFree}
            </button>
          </div>
        </section>
      </main>

      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <Flame className="w-6 h-6 text-orange-500 mr-2" />
            <span className="font-semibold">NICET Fire Alarm Prep</span>
          </div>
          <p className="text-gray-400 text-sm">
            © 2026 NICET Fire Alarm Level I Preparation. {language === 'en' ? 'All rights reserved.' : 'Todos los derechos reservados.'}
          </p>
        </div>
      </footer>
    </div>
  );
}

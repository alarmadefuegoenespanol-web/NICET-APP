import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Crown, X, CheckCircle } from 'lucide-react';
import { STRIPE_PRODUCTS } from '../stripe-config';

interface UpgradeModalProps {
  onClose: () => void;
  onUpgrade: () => void;
}

export default function UpgradeModal({ onClose, onUpgrade }: UpgradeModalProps) {
  const { t, language } = useLanguage();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = () => {
    window.open('https://buy.stripe.com/9B6eVfcc12WF95n4NldMI00', '_blank');
  };

  const features = [
    {
      en: 'Access to all 8 NICET training levels',
      es: 'Acceso a todos los 8 niveles de capacitación NICET'
    },
    {
      en: 'Unlimited practice questions',
      es: 'Preguntas de práctica ilimitadas'
    },
    {
      en: 'Full exam simulator access',
      es: 'Acceso completo al simulador de exámenes'
    },
    {
      en: 'Detailed performance statistics',
      es: 'Estadísticas detalladas de rendimiento'
    },
    {
      en: 'Bilingual content (English & Spanish)',
      es: 'Contenido bilingüe (Inglés y Español)'
    },
    {
      en: '4 months of unlimited access',
      es: '4 meses de acceso ilimitado'
    }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              {language === 'en' ? 'Upgrade to Premium' : 'Actualizar a Premium'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-6 text-white mb-6">
            <div className="text-center">
              <div className="text-5xl font-bold mb-2">$49</div>
              <div className="text-orange-100 text-lg">
                {language === 'en' ? '4 months access' : '4 meses de acceso'}
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {language === 'en' ? 'What\'s included:' : 'Qué incluye:'}
            </h3>
            <div className="space-y-3">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">
                    {language === 'en' ? feature.en : feature.es}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-orange-800">
              {language === 'en'
                ? 'Unlock comprehensive NICET Fire Alarm Systems Level I exam preparation with instant access to all training materials.'
                : 'Desbloquea una preparación completa para el examen NICET Fire Alarm Systems Nivel I con acceso instantáneo a todos los materiales de capacitación.'}
            </p>
          </div>

          <button
            onClick={handleUpgrade}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-xl font-semibold text-lg hover:from-orange-600 hover:to-red-600 transition-all shadow-lg hover:shadow-xl"
          >
            {language === 'en' ? 'Upgrade Now' : 'Actualizar Ahora'}
          </button>

          <p className="text-center text-sm text-gray-500 mt-4">
            {language === 'en'
              ? 'Secure payment processed by Stripe'
              : 'Pago seguro procesado por Stripe'}
          </p>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { STRIPE_PRODUCTS } from '../stripe-config';
import { CheckoutButton } from '../components/checkout/CheckoutButton';
import { Check, Flame } from 'lucide-react';

export default function PricingPage() {
  const product = STRIPE_PRODUCTS[0]; // NICET Fire Alarm Training

  const features = [
    'Complete NICET Level I curriculum',
    'Bilingual content (English & Spanish)',
    'Interactive practice questions',
    'Progress tracking and analytics',
    'Exam simulation mode',
    'Mobile-friendly learning',
    'Lifetime access to materials',
    'Certificate of completion'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-4">
            <Flame className="w-12 h-12 text-red-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Start Your NICET Training Today
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Get comprehensive bilingual training for the NICET Fire Alarm Systems Level I certification exam.
          </p>
        </div>

        <div className="max-w-lg mx-auto">
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-blue-200">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
              <h2 className="text-2xl font-bold text-white text-center">
                {product.name}
              </h2>
              <div className="text-center mt-4">
                <span className="text-4xl font-bold text-white">
                  ${product.price}
                </span>
                <span className="text-blue-100 ml-2">one-time payment</span>
              </div>
            </div>

            <div className="px-8 py-8">
              <p className="text-gray-600 text-center mb-8">
                {product.description}
              </p>

              <ul className="space-y-4 mb-8">
                {features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="text-center">
                <CheckoutButton
                  priceId={product.priceId}
                  mode={product.mode}
                  className="w-full text-lg py-4"
                >
                  Get Instant Access - ${product.price}
                </CheckoutButton>
              </div>

              <div className="mt-6 text-center">
                <p className="text-sm text-gray-500">
                  Secure payment powered by Stripe
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center">
          <div className="bg-white rounded-lg shadow-lg p-8 max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Why Choose Our Training?
            </h3>
            <div className="grid md:grid-cols-2 gap-6 text-left">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Bilingual Learning</h4>
                <p className="text-gray-600 text-sm">
                  Study in both English and Spanish to ensure complete understanding of fire alarm concepts.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Exam-Focused</h4>
                <p className="text-gray-600 text-sm">
                  Content specifically designed to help you pass the NICET Level I certification exam.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Interactive Practice</h4>
                <p className="text-gray-600 text-sm">
                  Hundreds of practice questions with detailed explanations to reinforce learning.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Progress Tracking</h4>
                <p className="text-gray-600 text-sm">
                  Monitor your learning progress and identify areas that need more attention.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
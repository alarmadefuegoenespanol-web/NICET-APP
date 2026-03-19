import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import PricingPage from './pages/PricingPage';
import SuccessPage from './pages/SuccessPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import PaymentSuccess from './pages/PaymentSuccess';
import { Pricing } from './pages/Pricing';
import { Success } from './pages/Success';
import { DeviceChangeNotification } from './components/DeviceChangeNotification';

function AppContent() {
  const { user, loading } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [showPricing, setShowPricing] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (showPricing) {
      return <PricingPage />;
    }
    if (showAuth) {
      return <AuthPage />;
    }
    return (
      <LandingPage
        onGetStarted={() => setShowAuth(true)}
        onUnlockCourse={() => window.open('https://buy.stripe.com/9B6eVfcc12WF95n4NldMI00', '_blank')}
      />
    );
  }

  return <Dashboard />;
}

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <BrowserRouter>
          <DeviceChangeNotification />
          <Routes>
            <Route path="/" element={<AppContent />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/success" element={<Success />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
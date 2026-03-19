import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { getProductByPriceId } from '../../stripe-config';
import { CheckCircle, Clock, XCircle } from 'lucide-react';

interface Subscription {
  subscription_status: string;
  price_id: string | null;
  current_period_end: number | null;
  cancel_at_period_end: boolean;
}

export function SubscriptionStatus() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubscription();
  }, []);

  const fetchSubscription = async () => {
    try {
      const { data, error } = await supabase
        .from('stripe_user_subscriptions')
        .select('subscription_status, price_id, current_period_end, cancel_at_period_end')
        .maybeSingle();

      if (error) {
        console.error('Error fetching subscription:', error);
      } else {
        setSubscription(data);
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!subscription || subscription.subscription_status === 'not_started') {
    return null;
  }

  const product = subscription.price_id ? getProductByPriceId(subscription.price_id) : null;
  const isActive = subscription.subscription_status === 'active';
  const isCanceled = subscription.subscription_status === 'canceled';
  const willCancel = subscription.cancel_at_period_end;

  const getStatusIcon = () => {
    if (isActive && !willCancel) return <CheckCircle className="w-5 h-5 text-green-500" />;
    if (willCancel) return <Clock className="w-5 h-5 text-yellow-500" />;
    return <XCircle className="w-5 h-5 text-red-500" />;
  };

  const getStatusText = () => {
    if (isActive && !willCancel) return 'Active';
    if (willCancel) return 'Canceling';
    if (isCanceled) return 'Canceled';
    return subscription.subscription_status;
  };

  const getStatusColor = () => {
    if (isActive && !willCancel) return 'text-green-700 bg-green-50 border-green-200';
    if (willCancel) return 'text-yellow-700 bg-yellow-50 border-yellow-200';
    return 'text-red-700 bg-red-50 border-red-200';
  };

  return (
    <div className={`rounded-lg border p-4 ${getStatusColor()}`}>
      <div className="flex items-center gap-3 mb-2">
        {getStatusIcon()}
        <div>
          <h3 className="font-medium">
            {product?.name || 'Subscription'}
          </h3>
          <p className="text-sm opacity-75">
            Status: {getStatusText()}
          </p>
        </div>
      </div>
      
      {subscription.current_period_end && (
        <p className="text-sm opacity-75">
          {willCancel ? 'Expires' : 'Renews'} on{' '}
          {new Date(subscription.current_period_end * 1000).toLocaleDateString()}
        </p>
      )}
    </div>
  );
}
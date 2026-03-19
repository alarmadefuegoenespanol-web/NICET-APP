import React from 'react';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useSubscription } from '../hooks/useSubscription';
import { getProductByPriceId } from '../stripe-config';

export function SubscriptionStatus() {
  const { subscription, orders, loading, hasAccess, hasPurchasedCourse } = useSubscription();

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-yellow-600 mr-3" />
          <div>
            <h3 className="text-sm font-medium text-yellow-800">No Active Plan</h3>
            <p className="text-sm text-yellow-700">Purchase the training course to get started.</p>
          </div>
        </div>
      </div>
    );
  }

  // Show course purchase status
  if (hasPurchasedCourse) {
    const completedOrder = orders.find(order => 
      order.order_status === 'completed' && order.payment_status === 'paid'
    );
    
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center">
          <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
          <div>
            <h3 className="text-sm font-medium text-green-800">NICET Fire Alarm Training</h3>
            <p className="text-sm text-green-700">
              Course purchased on {completedOrder?.order_date ? 
                new Date(completedOrder.order_date).toLocaleDateString() : 'recently'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show subscription status
  if (subscription?.subscription_status === 'active') {
    const product = subscription.price_id ? getProductByPriceId(subscription.price_id) : null;
    
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center">
          <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
          <div>
            <h3 className="text-sm font-medium text-green-800">
              {product?.name || 'Active Subscription'}
            </h3>
            <p className="text-sm text-green-700">
              {subscription.current_period_end ? 
                `Renews on ${new Date(subscription.current_period_end * 1000).toLocaleDateString()}` :
                'Active subscription'
              }
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
      <div className="flex items-center">
        <Clock className="h-5 w-5 text-gray-600 mr-3" />
        <div>
          <h3 className="text-sm font-medium text-gray-800">Subscription Status</h3>
          <p className="text-sm text-gray-600">
            Status: {subscription?.subscription_status || 'Unknown'}
          </p>
        </div>
      </div>
    </div>
  );
}
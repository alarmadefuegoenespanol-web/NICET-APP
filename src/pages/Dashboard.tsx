@@ .. @@
 import React from 'react';
 import { useAuth } from '../hooks/useAuth';
+import { SubscriptionStatus } from '../components/SubscriptionStatus';
 import { BookOpen, Trophy, Target, Clock } from 'lucide-react';
 
 export function Dashboard() {
@@ .. @@
         <div className="mb-8">
           <h1 className="text-3xl font-bold text-gray-900 mb-2">
             Welcome back, {user?.user_metadata?.full_name || user?.email}!
           </h1>
           <p className="text-gray-600">Continue your NICET Fire Alarm Systems Level I preparation</p>
         </div>
 
+        <div className="mb-8">
+          <SubscriptionStatus />
+        </div>
+
         {/* Stats Grid */}
         <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
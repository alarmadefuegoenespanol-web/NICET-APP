@@ .. @@
 import React from 'react';
 import { Link } from 'react-router-dom';
import { Flame, BookOpen, Trophy, Globe, ArrowRight, CreditCard } from 'lucide-react';
+import { Flame, BookOpen, Trophy, Globe, Users, Star, ArrowRight } from 'lucide-react';
 
 export function Home() {
 }
@@ .. @@
             <Link
-              to="/register"
-              className="bg-indigo-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition-colors"
              to="/pricing"
+              className="bg-indigo-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center"
             >
-              Start Learning Today
              <CreditCard className="w-5 h-5 mr-2" />
              View Pricing
+              <ArrowRight className="w-5 h-5 ml-2" />
             </Link>
             <Link
@@ .. @@
           <div className="text-center">
             <h2 className="text-3xl font-bold text-gray-900 mb-8">Ready to Get Certified?</h2>
             <p className="text-xl text-gray-600 mb-8">
-              Join thousands of professionals who have advanced their careers with our training.
+              Join professionals who have advanced their careers with our comprehensive training program.
             </p>
-            <Link
-              to="/register"
-              className="bg-indigo-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition-colors inline-block"
-            >
-              Get Started Now
-            </Link>
+            <div className="flex flex-col sm:flex-row gap-4 justify-center">
+              <Link
+                to="/pricing"
+                className="bg-indigo-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition-colors inline-flex items-center justify-center"
+              >
+                View Pricing
+                <ArrowRight className="w-5 h-5 ml-2" />
+              </Link>
+              <Link
+                to="/register"
+                className="bg-gray-100 text-gray-900 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-200 transition-colors inline-block"
+              >
+                Create Free Account
+              </Link>
+            </div>
           </div>
         </div>
       </section>
import React, { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { activateSubscription, SUBSCRIPTION_PLANS } from "../services/subscriptionService";
import { useNavigate } from "react-router-dom";
import { FiCheck } from "react-icons/fi";
import { CheckCircle2 } from "lucide-react";

export default function Subscription() {
  const { user, userProfile, setUserProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState("");

  const handleSubscribe = async (planKey) => {
    setError("");
    setLoading(planKey);

    try {
      const result = await activateSubscription(user.uid, planKey);
      
      setUserProfile({
        ...userProfile,
        subscription: {
          isActive: true,
          plan: planKey,
          expiryDate: result.expiryDate,
        },
      });

      alert("Subscription activated successfully!");
      navigate("/driver-dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(null);
    }
  };

  const isExpired = userProfile?.subscription?.isActive === false;
  const expiryDate = userProfile?.subscription?.expiryDate?.toDate?.() || 
                     new Date(userProfile?.subscription?.expiryDate);
  const daysRemaining = expiryDate ? Math.ceil((expiryDate - new Date()) / (1000 * 60 * 60 * 24)) : 0;

  return (
    <div className="min-h-screen bg-brand-bg py-16 pt-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-1/2 h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-brand-primary font-bold tracking-widest uppercase text-sm mb-3">Pricing</p>
          <h1 className="text-5xl font-heading font-extrabold text-brand-dark mb-6 tracking-tight">Choose Your Plan</h1>
          <p className="text-xl text-brand-muted font-medium">
            Subscribe to start creating rides, split costs, and earn on every journey you take.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-sm font-medium flex items-center gap-2 mb-10 max-w-2xl mx-auto">
              <span className="w-1.5 h-1.5 bg-red-600 rounded-full inline-block"></span>
              {error}
          </div>
        )}

        {userProfile?.subscription?.isActive && (
           <div className="bg-green-50 border border-green-200 text-green-800 px-6 py-5 rounded-2xl mb-12 max-w-2xl mx-auto flex items-center justify-between shadow-sm">
             <div className="flex items-center gap-3">
               <CheckCircle2 className="text-green-600 w-6 h-6" />
               <div>
                  <p className="font-bold">Active {userProfile.subscription.plan.charAt(0).toUpperCase() + userProfile.subscription.plan.slice(1)} Subscription</p>
                  {daysRemaining > 0 && (
                    <p className="text-sm font-medium text-green-700/80">{daysRemaining} days remaining</p>
                  )}
               </div>
             </div>
             <button onClick={() => navigate('/driver-dashboard')} className="bg-green-600 text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-green-700 transition-colors">
               Go to Dashboard
             </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {SUBSCRIPTION_PLANS.map((plan) => (
            <div
              key={plan.key}
              className={`rounded-3xl transition-all duration-300 relative ${
                plan.popular
                  ? "bg-brand-dark text-white shadow-[0_20px_50px_rgba(0,0,0,0.2)] scale-105 border border-white/10"
                  : "bg-white text-brand-dark shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
              } p-10 flex flex-col h-full`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-brand-primary text-brand-dark px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-8">
                <h2 className="text-3xl font-heading font-extrabold mb-2">{plan.name}</h2>
                <p className={plan.popular ? "text-gray-400 font-medium" : "text-brand-muted font-medium"}>{plan.duration}</p>
              </div>

              <div className="mb-8 pb-8 border-b border-opacity-10 border-gray-300">
                <div className="flex items-baseline">
                  <span className="text-5xl font-extrabold">₹{plan.price}</span>
                  <span className={`ml-2 font-medium ${plan.popular ? "text-gray-400" : "text-brand-muted"}`}>/one-time</span>
                </div>
              </div>

              <ul className="space-y-5 mb-10 flex-1">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <FiCheck className={`mt-1 flex-shrink-0 w-5 h-5 mr-3 ${plan.popular ? "text-brand-primary" : "text-green-500"}`} />
                    <span className={`font-medium ${plan.popular ? "text-gray-300" : "text-brand-dark"}`}>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscribe(plan.key)}
                disabled={loading === plan.key}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all transform hover:-translate-y-0.5 ${
                  plan.popular
                    ? "bg-brand-primary text-brand-dark hover:bg-yellow-400 shadow-[0_0_15px_rgba(212,169,55,0.3)] hover:shadow-[0_0_20px_rgba(212,169,55,0.5)]"
                    : "bg-brand-bg text-brand-dark hover:bg-gray-200"
                } disabled:opacity-50 disabled:hover:translate-y-0 mt-auto`}
              >
                {loading === plan.key ? "Processing..." : "Get Started"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";

export default function Home() {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({ from: "", to: "" });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchParams.from || searchParams.to) {
      navigate(`/search-ride?from=${searchParams.from}&to=${searchParams.to}`);
    } else {
      navigate("/search-ride");
    }
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row w-full font-sans overflow-hidden">
      {/* Left Panel - Light */}
      <div className="flex-1 bg-brand-bg pt-32 pb-16 px-6 md:px-12 lg:px-24 flex flex-col justify-center relative">
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="max-w-xl mx-auto md:mx-0 z-10"
        >
          <motion.p variants={fadeInUp} className="text-sm font-bold text-brand-muted tracking-[0.2em] uppercase mb-4">
            India’s Carpooling Platform
          </motion.p>
          
          <motion.h1 variants={fadeInUp} className="text-5xl md:text-6xl lg:text-7xl font-heading font-extrabold text-brand-dark leading-tight mb-6">
            The smarter way to <br className="hidden md:block"/>
            <span className="italic text-brand-secondary">travel.</span>
          </motion.h1>
          
          <motion.p variants={fadeInUp} className="text-lg text-brand-muted mb-12 max-w-md leading-relaxed">
            Split costs, reduce traffic, connect with trusted co-travelers daily. Join the most reliable ride-sharing network today.
          </motion.p>



          <motion.div variants={fadeInUp}>
            <button 
              onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
              className="w-14 h-14 rounded-full bg-white shadow-[0_8px_30px_rgb(0,0,0,0.08)] flex items-center justify-center text-brand-dark hover:scale-110 transition-transform group"
            >
              <FiArrowRight className="text-xl transform rotate-90 group-hover:rotate-0 transition-transform" />
            </button>
          </motion.div>
        </motion.div>
        
        {/* Subtle decorative elements */}
        <div className="absolute top-20 right-10 w-64 h-64 bg-brand-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-10 w-72 h-72 bg-brand-secondary/5 rounded-full blur-3xl"></div>
      </div>

      {/* Right Panel - Dark */}
      <div className="flex-1 bg-brand-dark flex flex-col justify-center items-center px-6 py-20 md:py-32 relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay pointer-events-none"></div>
        
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          className="w-full max-w-md relative z-10"
        >
          {(!user || userProfile?.role === "rider") ? (
            <div className="glass-dark p-8 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.4)] border border-white/10 relative overflow-hidden">
              {/* Glow effect behind form */}
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-brand-primary/30 rounded-full blur-3xl pointer-events-none"></div>
              
              <h2 className="text-3xl font-heading font-bold text-white mb-2">Find a Ride</h2>
              <p className="text-gray-400 mb-8 text-sm">Where are you heading today?</p>
              
              <form onSubmit={handleSearchSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">From</label>
                  <input 
                    type="text" 
                    value={searchParams.from}
                    onChange={(e) => setSearchParams({ ...searchParams, from: e.target.value })}
                    placeholder="Leaving from..." 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">To</label>
                  <input 
                    type="text" 
                    value={searchParams.to}
                    onChange={(e) => setSearchParams({ ...searchParams, to: e.target.value })}
                    placeholder="Going to..." 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
                  />
                </div>
                <button 
                  type="submit" 
                  className="w-full mt-4 bg-brand-primary text-brand-dark font-bold text-lg rounded-2xl py-4 flex items-center justify-center gap-2 hover:bg-yellow-400 transition-all hover:shadow-[0_0_20px_rgba(212,169,55,0.4)] transform hover:-translate-y-1"
                >
                  Find Rides <FiArrowRight />
                </button>
              </form>

              {user && (
                <div className="mt-6 text-center">
                  <Link to="/rider-dashboard" className="text-brand-primary hover:text-white text-sm font-medium transition-colors underline-offset-4 hover:underline">
                    Or go to your bookings →
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-dark p-10 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.4)] border border-white/10 text-center relative overflow-hidden">
               <div className="absolute -top-24 -left-24 w-48 h-48 bg-brand-secondary/30 rounded-full blur-3xl pointer-events-none"></div>
               
              <div className="w-20 h-20 bg-brand-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-brand-primary/30">
                <span className="text-3xl">🚗</span>
              </div>
              <h2 className="text-3xl font-heading font-bold text-white mb-3">Welcome, Driver!</h2>
              <p className="text-gray-400 mb-8">Ready to share your next journey and earn?</p>
              
              <div className="space-y-4">
                <Link to="/create-ride" className="w-full block bg-brand-primary text-brand-dark font-bold text-lg rounded-2xl py-4 hover:bg-yellow-400 transition-all hover:shadow-[0_0_20px_rgba(212,169,55,0.4)] transform hover:-translate-y-1">
                  Create a Ride
                </Link>
                <Link to="/driver-dashboard" className="w-full block bg-white/5 border border-white/10 text-white font-bold text-lg rounded-2xl py-4 hover:bg-white/10 transition-all">
                  Go to Dashboard
                </Link>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

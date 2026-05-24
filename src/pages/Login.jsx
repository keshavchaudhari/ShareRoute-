import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signIn } from "../services/authService";
import { FiMail, FiLock, FiArrowRight } from "react-icons/fi";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !password) {
      setError("Email and password are required");
      setLoading(false);
      return;
    }

    try {
      await signIn(email, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-primary/10 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-brand-secondary/5 rounded-full blur-3xl"></div>

      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] p-10 w-full max-w-md relative z-10 border border-white">
        <div className="text-center mb-10">
          <Link to="/" className="text-3xl font-heading font-bold text-brand-dark tracking-tight inline-block mb-3 hover:scale-105 transition-transform">
            Share<span className="text-brand-primary">Route</span>
          </Link>
          <p className="text-brand-muted font-medium">Welcome back! Please enter your details.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-sm font-medium flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-red-600 rounded-full inline-block"></span>
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-brand-dark ml-1">Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <FiMail className="text-gray-400" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-brand-dark focus:bg-white focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all placeholder-gray-400 font-medium"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center ml-1">
              <label className="block text-sm font-bold text-brand-dark">Password</label>
              <a href="#" className="text-sm font-semibold text-brand-primary hover:text-yellow-500 transition-colors">Forgot?</a>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <FiLock className="text-gray-400" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-brand-dark focus:bg-white focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all placeholder-gray-400 font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-primary text-brand-dark py-4 rounded-2xl font-bold text-lg hover:bg-yellow-400 transition-all shadow-[0_0_15px_rgba(212,169,55,0.3)] hover:shadow-[0_0_25px_rgba(212,169,55,0.5)] transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? "Logging in..." : <>Log In <FiArrowRight /></>}
          </button>
        </form>

        <p className="text-center text-brand-muted mt-8 font-medium">
          Don't have an account?{" "}
          <Link to="/register" className="text-brand-dark font-bold hover:text-brand-primary transition-colors">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

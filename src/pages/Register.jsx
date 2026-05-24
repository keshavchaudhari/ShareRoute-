import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signUp } from "../services/authService";
import { FiUser, FiMail, FiLock, FiArrowRight } from "react-icons/fi";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("rider");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!name || !email || !password) {
      setError("All fields are required");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    try {
      await signUp(email, password, name, role);
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 relative overflow-hidden py-12">
      <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none"></div>
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-secondary/10 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-brand-primary/10 rounded-full blur-3xl"></div>

      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] p-10 w-full max-w-md relative z-10 border border-white">
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-heading font-bold text-brand-dark tracking-tight inline-block mb-3 hover:scale-105 transition-transform">
            Share<span className="text-brand-primary">Route</span>
          </Link>
          <p className="text-brand-muted font-medium">Create your account to get started.</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          {error && (
             <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-sm font-medium flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-red-600 rounded-full inline-block"></span>
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-brand-dark ml-1">Full Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <FiUser className="text-gray-400" />
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-brand-dark focus:bg-white focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all placeholder-gray-400 font-medium"
              />
            </div>
          </div>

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
            <label className="block text-sm font-bold text-brand-dark ml-1">Password</label>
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

          <div className="space-y-2 pt-2">
            <label className="block text-sm font-bold text-brand-dark ml-1">I want to join as</label>
            <div className="grid grid-cols-2 gap-3">
              <label className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${role === 'driver' ? 'border-brand-primary bg-brand-primary/5 text-brand-dark' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                <input
                  type="radio"
                  value="driver"
                  checked={role === "driver"}
                  onChange={(e) => setRole(e.target.value)}
                  className="sr-only"
                />
                <span className="text-2xl mb-1">🚗</span>
                <span className="font-bold text-sm">Driver</span>
              </label>
              <label className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${role === 'rider' ? 'border-brand-primary bg-brand-primary/5 text-brand-dark' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                <input
                  type="radio"
                  value="rider"
                  checked={role === "rider"}
                  onChange={(e) => setRole(e.target.value)}
                  className="sr-only"
                />
                <span className="text-2xl mb-1">🧑‍💼</span>
                <span className="font-bold text-sm">Rider</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-primary text-brand-dark py-4 rounded-2xl font-bold text-lg hover:bg-yellow-400 transition-all shadow-[0_0_15px_rgba(212,169,55,0.3)] hover:shadow-[0_0_25px_rgba(212,169,55,0.5)] transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 flex items-center justify-center gap-2 mt-4"
          >
            {loading ? "Creating account..." : <>Sign Up <FiArrowRight /></>}
          </button>
        </form>

        <p className="text-center text-brand-muted mt-8 font-medium">
          Already have an account?{" "}
          <Link to="/login" className="text-brand-dark font-bold hover:text-brand-primary transition-colors">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

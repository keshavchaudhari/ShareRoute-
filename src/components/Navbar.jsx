import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { signOutUser } from "../services/authService";
import { FiMenu, FiX, FiLogOut, FiUser } from "react-icons/fi";

export default function Navbar() {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await signOutUser();
    navigate("/");
  };

  const isHome = location.pathname === "/";

  return (
    <nav 
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled || !isHome ? "bg-brand-dark/95 backdrop-blur-md shadow-lg py-3" : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center relative">
        {/* Logo */}
        <Link to="/" className="text-2xl font-heading font-bold text-white tracking-tight flex items-center z-10">
          Share<span className="text-brand-primary">Route</span>
        </Link>

        {/* Desktop Menu - Center */}
        <div className="hidden md:flex items-center gap-8 absolute left-1/2 transform -translate-x-1/2">
          {!user ? (
            <>
              <Link to="/search-ride" className="text-gray-300 hover:text-white font-medium transition-colors relative group">
                Rides
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand-primary transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link to="/" className="text-gray-300 hover:text-white font-medium transition-colors relative group">
                About
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand-primary transition-all duration-300 group-hover:w-full"></span>
              </Link>
            </>
          ) : (
            <>
              {userProfile?.role === "driver" ? (
                <>
                  <Link to="/driver-dashboard" className="text-gray-300 hover:text-white font-medium transition-colors relative group">My Rides<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand-primary transition-all duration-300 group-hover:w-full"></span></Link>
                  <Link to="/subscription" className="text-gray-300 hover:text-white font-medium transition-colors relative group">Subscription<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand-primary transition-all duration-300 group-hover:w-full"></span></Link>
                </>
              ) : (
                <>
                  <Link to="/search-ride" className="text-gray-300 hover:text-white font-medium transition-colors relative group">Search Rides<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand-primary transition-all duration-300 group-hover:w-full"></span></Link>
                  <Link to="/rider-dashboard" className="text-gray-300 hover:text-white font-medium transition-colors relative group">My Bookings<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand-primary transition-all duration-300 group-hover:w-full"></span></Link>
                </>
              )}
            </>
          )}
        </div>

        {/* Desktop Menu - Right */}
        <div className="hidden md:flex items-center gap-4 z-10">
          {!user ? (
            <>
              <Link to="/login" className="text-white hover:text-brand-primary font-medium transition-colors">
                Log in
              </Link>
              <Link to="/register" className="bg-brand-primary text-brand-dark px-5 py-2 rounded-full font-semibold hover:bg-yellow-400 transition-all shadow-[0_0_15px_rgba(212,169,55,0.4)] hover:shadow-[0_0_25px_rgba(212,169,55,0.6)] transform hover:-translate-y-0.5">
                Sign Up Free
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-5">
              <Link to="/profile" className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
                <div className="w-8 h-8 rounded-full bg-brand-primary/20 flex items-center justify-center border border-brand-primary/30">
                  <FiUser className="text-brand-primary" />
                </div>
                <span className="font-medium text-sm">{userProfile?.name}</span>
              </Link>
              <button onClick={handleLogout} className="text-gray-400 hover:text-brand-secondary transition-colors" title="Logout">
                <FiLogOut size={20} />
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden text-white p-2 z-10">
          {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden absolute top-full left-0 w-full bg-brand-dark/95 backdrop-blur-xl border-t border-white/10 transition-all duration-300 overflow-hidden ${mobileMenuOpen ? "max-h-[400px] opacity-100" : "max-h-0 opacity-0"}`}>
        <div className="flex flex-col px-6 py-4 space-y-4">
          {!user ? (
            <>
              <Link to="/search-ride" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-brand-primary font-medium py-2">Rides</Link>
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-brand-primary font-medium py-2">About</Link>
              <hr className="border-white/10" />
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-white hover:text-brand-primary font-medium py-2">Log in</Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="bg-brand-primary text-brand-dark px-6 py-3 rounded-xl font-semibold text-center mt-2">Sign Up Free</Link>
            </>
          ) : (
            <>
              {userProfile?.role === "driver" ? (
                <>
                  <Link to="/driver-dashboard" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-brand-primary font-medium py-2">My Rides</Link>
                  <Link to="/subscription" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-brand-primary font-medium py-2">Subscription</Link>
                </>
              ) : (
                <>
                  <Link to="/search-ride" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-brand-primary font-medium py-2">Search Rides</Link>
                  <Link to="/rider-dashboard" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-brand-primary font-medium py-2">My Bookings</Link>
                </>
              )}
              <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-brand-primary font-medium py-2">Profile</Link>
              <hr className="border-white/10" />
              <button onClick={() => { setMobileMenuOpen(false); handleLogout(); }} className="text-brand-secondary font-medium py-2 text-left flex items-center gap-2">
                <FiLogOut /> Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

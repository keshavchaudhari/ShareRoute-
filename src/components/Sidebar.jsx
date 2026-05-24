import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Navigation, Map, Search, CreditCard } from "lucide-react";

export default function Sidebar() {
  const location = useLocation();

  const links = [
    { to: "/", icon: <Home size={18} />, label: "Home" },
    { to: "/driver-dashboard", icon: <Navigation size={18} />, label: "Driver Dashboard" },
    { to: "/rider-dashboard", icon: <Map size={18} />, label: "Rider Dashboard" },
    { to: "/search-ride", icon: <Search size={18} />, label: "Search Rides" },
    { to: "/subscription", icon: <CreditCard size={18} />, label: "Subscription" },
  ];

  return (
    <div className="w-72 bg-white shadow-[0_0_30px_rgba(0,0,0,0.03)] border-r border-gray-100 h-screen flex flex-col">
      <div className="p-8">
        <h2 className="text-2xl font-heading font-extrabold text-brand-dark mb-8 tracking-tight flex items-center">
          Share<span className="text-brand-primary">Route</span>
        </h2>
        <nav className="space-y-3">
          {links.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all ${
                  isActive
                    ? "bg-brand-primary/10 text-brand-primary border border-brand-primary/20"
                    : "text-brand-muted hover:bg-gray-50 hover:text-brand-dark border border-transparent"
                }`}
              >
                {link.icon}
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
      
      <div className="mt-auto p-8 border-t border-gray-100 bg-brand-bg/50 mx-4 mb-4 rounded-3xl text-center">
         <div className="w-10 h-10 bg-brand-primary/10 rounded-full flex items-center justify-center text-brand-primary font-bold text-lg mx-auto mb-3">
           🚗
         </div>
         <p className="text-sm font-bold text-brand-dark">ShareRoute Pro</p>
         <p className="text-xs text-brand-muted font-medium mt-1">Upgrade your travel experience.</p>
      </div>
    </div>
  );
}

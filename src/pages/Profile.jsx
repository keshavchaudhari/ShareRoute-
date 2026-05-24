import React from "react";
import { useAuth } from "../hooks/useAuth";
import { signOutUser } from "../services/authService";
import { useNavigate } from "react-router-dom";
import { User, Mail, Shield, LogOut } from "lucide-react";

export default function Profile() {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOutUser();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-brand-bg py-12 pt-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-heading font-extrabold text-brand-dark mb-2 tracking-tight">Your Profile</h1>
        <p className="text-brand-muted font-medium mb-10">Manage your account settings and preferences</p>

        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden relative">
          {/* Top Decorative Header */}
          <div className="h-32 bg-brand-dark relative overflow-hidden">
             <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-primary/20 rounded-full blur-3xl"></div>
          </div>
          
          <div className="px-8 pb-10">
            {/* Avatar overlaying the header */}
            <div className="relative -mt-16 mb-8 flex justify-between items-end">
              <div className="w-32 h-32 bg-white rounded-full p-2 shadow-lg">
                <div className="w-full h-full bg-brand-bg rounded-full flex items-center justify-center border-4 border-brand-primary/20 text-brand-primary font-bold text-5xl">
                   {userProfile?.name?.charAt(0).toUpperCase() || "U"}
                </div>
              </div>
              <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border mb-4 ${
                userProfile?.role === 'driver' ? 'bg-brand-primary/10 text-brand-dark border-brand-primary/20' : 'bg-gray-100 text-gray-700 border-gray-200'
              }`}>
                {userProfile?.role || "User"}
              </span>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-brand-bg/50 border border-gray-50">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center flex-shrink-0">
                  <User className="text-brand-muted w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Full Name</p>
                  <p className="text-xl font-bold text-brand-dark">{userProfile?.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-brand-bg/50 border border-gray-50">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center flex-shrink-0">
                  <Mail className="text-brand-muted w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Email Address</p>
                  <p className="text-lg font-bold text-brand-dark">{user?.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-brand-bg/50 border border-gray-50">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center flex-shrink-0">
                  <Shield className="text-brand-muted w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Account Role</p>
                  <p className="text-lg font-bold text-brand-dark capitalize">{userProfile?.role}</p>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-gray-100 flex justify-end">
              <button
                onClick={handleSignOut}
                className="bg-red-50 text-red-600 hover:bg-red-100 px-8 py-3.5 rounded-xl font-bold transition-colors flex items-center gap-2 border border-red-100"
              >
                <LogOut className="w-5 h-5" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

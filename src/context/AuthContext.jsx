import React, { createContext, useEffect, useState } from "react";
import { onAuthChange, getCurrentUser, getUserProfile } from "../services/authService";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Listen to auth state changes
    const unsubscribe = onAuthChange(async (authUser) => {
      if (authUser) {
        setUser(authUser);
        try {
          const profile = await getUserProfile(authUser.uid);
          setUserProfile(profile);
        } catch (err) {
          setError(err.message);
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, error, setUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

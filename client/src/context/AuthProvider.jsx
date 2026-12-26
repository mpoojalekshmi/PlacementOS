import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";

import {
  loginUser,
  registerUser,
  getCurrentUser,
} from "../services/authService";

import {
  getToken,
  setToken,
  removeToken,
} from "../utils/tokenStorage";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setAuthToken] = useState(getToken);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Restore authentication after page refresh
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const savedToken = getToken();

        if (!savedToken) return;

        const response = await getCurrentUser();
        const data = response.data ?? response;

        setUser(data.user ?? data.data?.user ?? data);
      } catch (error) {
        if (error.response?.status === 401) {
          removeToken();
          setAuthToken(null);
          setUser(null);
        } else {
          setAuthError(
            error.userMessage || "Unable to verify your session."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Login
  const login = async (credentials) => {
    setAuthError(null);

    const response = await loginUser(credentials);
    const data = response.data ?? response;

    const newToken = data.token ?? data.data?.token;

    if (!newToken) {
      throw new Error("Login token was not received.");
    }

    setToken(newToken);

    try {
      let currentUser = data.user ?? data.data?.user;

      if (!currentUser) {
        const profile = await getCurrentUser();
        const profileData = profile.data ?? profile;

        currentUser =
          profileData.user ??
          profileData.data?.user ??
          profileData;
      }

      setAuthToken(newToken);
      setUser(currentUser);

      return data;
    } catch (error) {
      removeToken();
      setAuthToken(null);
      setUser(null);
      throw error;
    }
  };

  // Register
  const register = async (credentials) => {
    return await registerUser(credentials);
  };

  // Logout
  const logout = () => {
    removeToken();
    setAuthToken(null);
    setUser(null);
    setAuthError(null);
  };

  // Handle expired or invalid tokens
  useEffect(() => {
    window.addEventListener(
      "placementos:unauthorized",
      logout
    );

    return () => {
      window.removeEventListener(
        "placementos:unauthorized",
        logout
      );
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        authError,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
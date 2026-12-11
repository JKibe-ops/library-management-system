import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

const TOKEN_KEY = "access_token";
const USER_KEY = "open-shelf-user";
const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_KEY);
    return {
      token,
      user: storedUser ? JSON.parse(storedUser) : null,
    };
  } catch (error) {
    console.error("Could not restore the saved sign-in session.", error);
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  const signIn = useCallback((result) => {
    if (!result?.access_token || !result.user?.id) {
      throw new Error("The authentication response was incomplete.");
    }
    try {
      localStorage.setItem(TOKEN_KEY, result.access_token);
      localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    } catch (error) {
      console.error("Could not persist the sign-in session.", error);
      throw new Error("Your session could not be saved in this browser.");
    }
    setAuth({ token: result.access_token, user: result.user });
  }, []);

  const signOut = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (error) {
      console.error("Could not clear the saved sign-in session.", error);
    }
    setAuth({ token: null, user: null });
  }, []);

  const value = useMemo(
    () => ({ ...auth, signIn, signOut }),
    [auth, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}

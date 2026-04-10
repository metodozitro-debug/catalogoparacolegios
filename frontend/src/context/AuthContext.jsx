import { createContext, useContext, useMemo, useState } from "react";

const USER_STORAGE_KEY = "portal-user-session";
const ADMIN_STORAGE_KEY = "portal-admin-session";

const readStorage = (key) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

const writeStorage = (key, value) => {
  if (value) {
    localStorage.setItem(key, JSON.stringify(value));
    return;
  }
  localStorage.removeItem(key);
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [userSession, setUserSessionState] = useState(() => readStorage(USER_STORAGE_KEY));
  const [adminSession, setAdminSessionState] = useState(() => readStorage(ADMIN_STORAGE_KEY));

  const setUserSession = (session) => {
    setUserSessionState(session);
    writeStorage(USER_STORAGE_KEY, session);
  };

  const setAdminSession = (session) => {
    setAdminSessionState(session);
    writeStorage(ADMIN_STORAGE_KEY, session);
  };

  const logoutUser = () => setUserSession(null);
  const logoutAdmin = () => setAdminSession(null);

  const value = useMemo(
    () => ({
      userSession,
      adminSession,
      setUserSession,
      setAdminSession,
      logoutUser,
      logoutAdmin,
      isUserAuthenticated: Boolean(userSession?.token),
      isAdminAuthenticated: Boolean(adminSession?.token),
    }),
    [userSession, adminSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
};


import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import api from "../services/api";
import type {
  LoginRequest,
  SignupRequest,
  TokenResponse,
  User,
} from "../types/auth";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: LoginRequest) => Promise<User>;
  signup: (data: SignupRequest) => Promise<unknown>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<void> => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setUser(null);
      return;
    }

    try {
      const response = await api.get<User>("/api/auth/me");

      // Do not apply a response belonging to an older session.
      if (localStorage.getItem("access_token") !== token) return;

      setUser(response.data);
      localStorage.setItem("user", JSON.stringify(response.data));
    } catch (error) {
      if (localStorage.getItem("access_token") === token) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        setUser(null);
      }
    }
  }, []);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await refreshUser();
      } finally {
        setLoading(false);
      }
    };

    void initializeAuth();
  }, [refreshUser]);

  const login = async (data: LoginRequest): Promise<User> => {
    // Remove an old or expired session before starting a new login.
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setUser(null);

    try {
      const response = await api.post<TokenResponse>(
        "/api/auth/login",
        data
      );

      const newToken = response.data.access_token;

      if (!newToken) {
        throw new Error("Login failed: access token not received.");
      }

      // Save the newly issued token.
      localStorage.setItem("access_token", newToken);

      // Verify the new token and retrieve the user.
      const userResponse = await api.get<User>("/api/auth/me");

      setUser(userResponse.data);
      localStorage.setItem("user", JSON.stringify(userResponse.data));

      return userResponse.data;
    } catch (error) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      setUser(null);
      throw error;
    }
  };

  const signup = async (data: SignupRequest): Promise<unknown> => {
    const response = await api.post("/api/auth/signup", data);
    return response.data;
  };

  const logout = (): void => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
};

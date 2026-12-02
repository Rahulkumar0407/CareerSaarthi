"use client";

import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { api, getToken } from "@/api/client";
import type { AuthUser, Profile } from "@/lib/types";

type AppUserContextValue = {
  user: AuthUser | null;
  profile: Profile | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => void;
};

const AppUserContext = createContext<AppUserContextValue>({
  user: null,
  profile: null,
  loading: true,
  refresh: async () => {},
  logout: () => {},
});

const AUTH_KEYS = [
  "careersaarthi_token",
  "careersaarthi_user",
  "careersaarthi_user_id",
];

export function AppUserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const userData = await api.get<AuthUser>("/api/auth/me");
      setUser(userData);

      try {
        const profileData = await api.get<Profile>(
          `/api/profiles/${userData._id}`,
        );
        setProfile(profileData);
      } catch {
        setProfile(null);
      }
    } catch (error) {
      console.error("Auth initialization failed:", error);
      AUTH_KEYS.forEach((key) => localStorage.removeItem(key));
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = useCallback(() => {
    AUTH_KEYS.forEach((key) => localStorage.removeItem(key));
    setUser(null);
    setProfile(null);
  }, []);

  return (
    <AppUserContext.Provider
      value={{ user, profile, loading, refresh, logout }}
    >
      {children}
    </AppUserContext.Provider>
  );
}

export const useAppUser = () => useContext(AppUserContext);

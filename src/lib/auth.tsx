"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { supabaseBrowser } from "./supabase/client";
import { isSupabaseConfigured } from "./env";
import type { Profile } from "./types";

type AuthState = {
  configured: boolean; loading: boolean; userId: string | null; email: string | null;
  profile: Profile | null; refreshProfile: () => Promise<void>;
};
const Ctx = createContext<AuthState>({ configured: isSupabaseConfigured, loading: true, userId: null, email: null, profile: null, refreshProfile: async () => {} });
export const useAuth = () => useContext(Ctx);

const LOCAL_PROFILE_KEY = "ps-local-profile";
export function localProfile(): Profile | null {
  try { const raw = localStorage.getItem(LOCAL_PROFILE_KEY); return raw ? (JSON.parse(raw) as Profile) : null; }
  catch { return null; }
}
export function saveLocalProfile(p: Profile) {
  try { localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(p)); } catch { /* ignore */ }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const refreshProfile = async () => {
    const sb = supabaseBrowser();
    if (!sb) { setProfile(localProfile()); return; }
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { setProfile(null); return; }
    const { data } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
    setProfile((data as Profile) ?? null);
  };

  useEffect(() => {
    const sb = supabaseBrowser();
    if (!sb) { setProfile(localProfile()); setLoading(false); return; }
    sb.auth.getSession().then(async ({ data }) => {
      setUserId(data.session?.user.id ?? null);
      setEmail(data.session?.user.email ?? null);
      await refreshProfile();
      setLoading(false);
    });
    const { data: sub } = sb.auth.onAuthStateChange(async (_e, session) => {
      setUserId(session?.user.id ?? null);
      setEmail(session?.user.email ?? null);
      await refreshProfile();
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <Ctx.Provider value={{ configured: isSupabaseConfigured, loading, userId, email, profile, refreshProfile }}>{children}</Ctx.Provider>;
}

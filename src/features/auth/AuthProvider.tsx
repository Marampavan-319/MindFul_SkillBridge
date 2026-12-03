import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AuthError, Session, User } from "@supabase/supabase-js";
import { getSupabaseClient, supabaseConfiguration } from "../../lib/supabase";
import { ServiceError, asServiceError, throwIfError } from "../../lib/serviceError";

export type AuthContextValue = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  roleLoading: boolean;
  isAdmin: boolean;
  /** Configuration/authentication lookup diagnostics; never contains credentials. */
  error: string | null;
  roleError: string | null;
  signIn: (email: string, password: string) => Promise<{ user: User | null; session: Session | null }>;
  signUp: (email: string, password: string, redirectTo?: string) => Promise<{ user: User | null; session: Session | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string, redirectTo?: string) => Promise<void>;
  updatePassword: (password: string) => Promise<User>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function authFailure(error: AuthError): ServiceError {
  return asServiceError(error);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [roleLoading, setRoleLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);
  const roleRequest = useRef(0);

  const refreshAdminRole = useCallback(async (userId: string | null) => {
    const requestId = ++roleRequest.current;
    if (!userId) {
      setIsAdmin(false);
      setRoleError(null);
      setRoleLoading(false);
      return;
    }
    setIsAdmin(false);
    setRoleError(null);
    setRoleLoading(true);
    try {
      const { data, error: queryError } = await getSupabaseClient()
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      throwIfError(queryError);
      if (requestId !== roleRequest.current) return;
      setIsAdmin(data?.role === "admin");
      setRoleError(null);
    } catch (reason) {
      if (requestId !== roleRequest.current) return;
      setIsAdmin(false);
      setRoleError(asServiceError(reason).message);
    } finally {
      if (requestId === roleRequest.current) setRoleLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!supabaseConfiguration.configured) {
      setError(supabaseConfiguration.error);
      setLoading(false);
      return;
    }
    const client = getSupabaseClient();
    let active = true;
    let authStateChangeCount = 0;
    const { data: subscription } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      authStateChangeCount += 1;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setError(null);
      void refreshAdminRole(nextSession?.user.id ?? null);
      setLoading(false);
    });

    client.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active || authStateChangeCount > 0) return;
      if (sessionError) setError(sessionError.message);
      setSession(data.session);
      setUser(data.session?.user ?? null);
      void refreshAdminRole(data.session?.user.id ?? null);
      setLoading(false);
    }).catch((reason: unknown) => {
      if (!active || authStateChangeCount > 0) return;
      setError(asServiceError(reason).message);
      setSession(null);
      setUser(null);
      setRoleLoading(false);
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [refreshAdminRole]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error: authError } = await getSupabaseClient().auth.signInWithPassword({ email, password });
    if (authError) throw authFailure(authError);
    return { user: data.user, session: data.session };
  }, []);

  const signUp = useCallback(async (email: string, password: string, redirectTo?: string) => {
    const { data, error: authError } = await getSupabaseClient().auth.signUp({
      email,
      password,
      options: redirectTo ? { emailRedirectTo: redirectTo } : undefined,
    });
    if (authError) throw authFailure(authError);
    return { user: data.user, session: data.session };
  }, []);

  const signOut = useCallback(async () => {
    const { error: authError } = await getSupabaseClient().auth.signOut();
    if (authError) throw authFailure(authError);
    setUser(null);
    setSession(null);
    setIsAdmin(false);
    setRoleLoading(false);
    setRoleError(null);
    roleRequest.current += 1;
  }, []);

  const resetPassword = useCallback(async (email: string, redirectTo?: string) => {
    const { error: authError } = await getSupabaseClient().auth.resetPasswordForEmail(email, {
      redirectTo: redirectTo ?? (typeof window !== "undefined" ? window.location.origin : undefined),
    });
    if (authError) throw authFailure(authError);
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { data, error: authError } = await getSupabaseClient().auth.updateUser({ password });
    if (authError) throw authFailure(authError);
    if (!data.user) throw new ServiceError("Password update completed without a user response.");
    return data.user;
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    session,
    loading,
    roleLoading,
    isAdmin,
    error,
    roleError,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
  }), [user, session, loading, roleLoading, isAdmin, error, roleError, signIn, signUp, signOut, resetPassword, updatePassword]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within an AuthProvider.");
  return value;
}

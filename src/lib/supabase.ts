import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ServiceError } from "./serviceError";
import type { Database } from "../types/database";

const env = import.meta.env;
const url = env.VITE_SUPABASE_URL?.trim() ?? "";
const key =
  env.VITE_SUPABASE_ANON_KEY?.trim() ||
  env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  "";

export type SupabaseConfiguration = {
  configured: boolean;
  error: string | null;
  url: string | null;
  keySource: "anon" | "publishable" | null;
};

let urlIsValid = false;
if (url) {
  try {
    const parsedUrl = new URL(url);
    urlIsValid =
      parsedUrl.protocol === "https:" ||
      parsedUrl.hostname === "localhost" ||
      parsedUrl.hostname === "127.0.0.1" ||
      parsedUrl.hostname === "[::1]";
  } catch {
    urlIsValid = false;
  }
}

const configError = !url
  ? "Supabase is not configured: set VITE_SUPABASE_URL."
  : !urlIsValid
    ? "Supabase is not configured: VITE_SUPABASE_URL must be a valid HTTPS URL (localhost and loopback addresses are allowed for development)."
    : !key
      ? "Supabase is not configured: set VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_KEY."
      : null;

export const supabaseConfiguration: SupabaseConfiguration = {
  configured: configError === null,
  error: configError,
  url: urlIsValid ? url : null,
  keySource: key ? (env.VITE_SUPABASE_ANON_KEY?.trim() ? "anon" : "publishable") : null,
};

/** Null when env configuration is missing/invalid; public routes can still render. */
export const supabase: SupabaseClient<Database> | null = configError
  ? null
  : createClient<Database>(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });

export function getSupabaseClient(): SupabaseClient<Database> {
  if (!supabase) {
    throw new ServiceError(configError ?? "Supabase client is unavailable.");
  }
  return supabase;
}

export function getSupabaseConfiguration(): SupabaseConfiguration {
  return supabaseConfiguration;
}

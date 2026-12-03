import { getSupabaseClient } from "../lib/supabase";
import { requireData, throwIfError } from "../lib/serviceError";
import type { Profile } from "../types/database";

export type ProfileUpdate = Partial<
  Pick<Profile, "username" | "display_name" | "bio" | "avatar_path" | "visibility" | "discoverable" | "timezone">
>;

export const profileService = {
  async getById(userId: string): Promise<Profile | null> {
    const { data, error } = await getSupabaseClient()
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    throwIfError(error);
    return data;
  },

  async update(userId: string, changes: ProfileUpdate): Promise<Profile> {
    const { data, error } = await getSupabaseClient()
      .from("profiles")
      .update(changes)
      .eq("id", userId)
      .select("*")
      .single();
    throwIfError(error);
    return requireData(data, "Profile update returned no row; it may be missing or access may be denied.");
  },
};

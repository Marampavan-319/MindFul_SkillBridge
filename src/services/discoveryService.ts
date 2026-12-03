import { getSupabaseClient } from "../lib/supabase";
import { throwIfError } from "../lib/serviceError";
import type { DiscoverableProfile, OfferedSkill } from "../types/database";

export const discoveryService = {
  async searchProfiles(options: {
    currentUserId?: string;
    text?: string;
    limit?: number;
  } = {}): Promise<DiscoverableProfile[]> {
    const limit = Math.max(1, Math.min(options.limit ?? 30, 100));
    let query = getSupabaseClient()
      .from("discoverable_profiles")
      .select("id, username, display_name, bio, avatar_path, timezone")
      .limit(limit);
    if (options.currentUserId) query = query.neq("id", options.currentUserId);
    if (options.text?.trim()) {
      const term = options.text.trim().replace(/[,%()"\\]/g, "");
      if (term) query = query.or(`username.ilike.%${term}%,display_name.ilike.%${term}%`);
    }
    const { data, error } = await query;
    throwIfError(error);
    return data ?? [];
  },

  async listActiveOffersForSkill(skillId: string): Promise<OfferedSkill[]> {
    const { data, error } = await getSupabaseClient()
      .from("offered_skills")
      .select("*")
      .eq("skill_id", skillId)
      .eq("active", true)
      .order("id");
    throwIfError(error);
    return data ?? [];
  },

  async listActiveOffersForUser(userId: string): Promise<OfferedSkill[]> {
    const { data, error } = await getSupabaseClient()
      .from("offered_skills")
      .select("*")
      .eq("user_id", userId)
      .eq("active", true)
      .order("id");
    throwIfError(error);
    return data ?? [];
  },
};

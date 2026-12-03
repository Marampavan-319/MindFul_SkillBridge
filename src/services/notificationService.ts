import { getSupabaseClient } from "../lib/supabase";
import { requireData, throwIfError } from "../lib/serviceError";
import type { Notification } from "../types/database";

export const notificationService = {
  async listForUser(userId: string, options: { unreadOnly?: boolean; limit?: number } = {}): Promise<Notification[]> {
    let query = getSupabaseClient()
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(Math.max(1, Math.min(options.limit ?? 50, 100)));
    if (options.unreadOnly) query = query.is("read_at", null);
    const { data, error } = await query;
    throwIfError(error);
    return data ?? [];
  },

  async markRead(notificationId: string): Promise<Notification> {
    const { data, error } = await getSupabaseClient()
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", notificationId)
      .select("*")
      .single();
    throwIfError(error);
    return requireData(data, "Marking the notification read returned no row; it may be missing or access may be denied.");
  },

  async markAllRead(userId: string): Promise<void> {
    const { error } = await getSupabaseClient()
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", userId)
      .is("read_at", null);
    throwIfError(error);
  },
};

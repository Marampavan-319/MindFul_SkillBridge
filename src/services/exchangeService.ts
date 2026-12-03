import { getSupabaseClient } from "../lib/supabase";
import { requireData, ServiceError, throwIfError } from "../lib/serviceError";
import type { Exchange, ExchangeEvent, ExchangeSkill, ExchangeStatus } from "../types/database";

export type ExchangeRequest = {
  recipient_id: string;
  request_message?: string | null;
  requested_skill_ids: string[];
  offered_skill_ids: string[];
};

export type ExchangeSkillInput = Pick<ExchangeSkill, "skill_id" | "owner_id">;

async function runTransition(
  exchangeId: string,
  transition: "accept" | "reject" | "cancel",
): Promise<Exchange> {
  const client = getSupabaseClient();
  let rpcError: unknown;
  if (transition === "accept") {
    ({ error: rpcError } = await client.rpc("accept_exchange_request", { p_exchange_id: exchangeId }));
  } else if (transition === "reject") {
    ({ error: rpcError } = await client.rpc("reject_exchange_request", { p_exchange_id: exchangeId }));
  } else {
    ({ error: rpcError } = await client.rpc("cancel_exchange_request", { p_exchange_id: exchangeId }));
  }
  throwIfError(rpcError);

  const { data, error } = await client
    .from("exchanges")
    .select("*")
    .eq("id", exchangeId)
    .maybeSingle();
  throwIfError(error);
  return requireData(data, `The ${transition} RPC succeeded, but the exchange is not visible to this user.`);
}

export const exchangeService = {
  async listForUser(userId: string): Promise<Exchange[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from("exchanges")
      .select("*")
      .or(`requester_id.eq.${userId},recipient_id.eq.${userId}`)
      .order("updated_at", { ascending: false });
    throwIfError(error);
    return data ?? [];
  },

  async getById(exchangeId: string): Promise<Exchange | null> {
    const { data, error } = await getSupabaseClient()
      .from("exchanges")
      .select("*")
      .eq("id", exchangeId)
      .maybeSingle();
    throwIfError(error);
    return data;
  },

  async createRequest(input: ExchangeRequest): Promise<Exchange> {
    const client = getSupabaseClient();
    const { data: exchangeId, error } = await client.rpc("create_exchange_request", {
      p_recipient_id: input.recipient_id,
      p_request_message: input.request_message ?? null,
      p_requested_skill_ids: input.requested_skill_ids,
      p_offered_skill_ids: input.offered_skill_ids,
    });
    throwIfError(error);
    const id = requireData(exchangeId, "Exchange request RPC returned no exchange ID.");
    const { data, error: readError } = await client
      .from("exchanges")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    throwIfError(readError);
    return requireData(data, "Exchange request was created, but the resulting exchange is not visible.");
  },

  async acceptRequest(exchangeId: string): Promise<Exchange> {
    return runTransition(exchangeId, "accept");
  },

  async rejectRequest(exchangeId: string): Promise<Exchange> {
    return runTransition(exchangeId, "reject");
  },

  async cancelRequest(exchangeId: string): Promise<Exchange> {
    return runTransition(exchangeId, "cancel");
  },

  async updateStatus(_exchangeId: string, _status: ExchangeStatus): Promise<never> {
    throw new ServiceError(
      "Direct exchange status updates are unsupported. Use acceptRequest, rejectRequest, or cancelRequest; other transitions require a future authorized RPC.",
    );
  },

  async listSkills(exchangeId: string): Promise<ExchangeSkill[]> {
    const { data, error } = await getSupabaseClient()
      .from("exchange_skills")
      .select("*")
      .eq("exchange_id", exchangeId)
      .order("id");
    throwIfError(error);
    return data ?? [];
  },

  async addSkill(_exchangeId: string, _input: ExchangeSkillInput): Promise<never> {
    throw new ServiceError(
      "Direct exchange skill writes are unsupported. Skill selections must be included when creating the request through create_exchange_request.",
    );
  },

  async listEvents(exchangeId: string): Promise<ExchangeEvent[]> {
    const { data, error } = await getSupabaseClient()
      .from("exchange_events")
      .select("*")
      .eq("exchange_id", exchangeId)
      .order("created_at");
    throwIfError(error);
    return data ?? [];
  },
};

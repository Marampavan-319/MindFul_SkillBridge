import { getSupabaseClient } from "../lib/supabase";
import { requireData, throwIfError } from "../lib/serviceError";
import type { LearningGoal, OfferedSkill, Skill, SkillCategory } from "../types/database";

export type OfferedSkillInput = Pick<OfferedSkill, "skill_id" | "proficiency"> &
  Partial<Pick<OfferedSkill, "description" | "active">>;
export type LearningGoalInput = Pick<LearningGoal, "skill_id" | "goal"> &
  Partial<Pick<LearningGoal, "proficiency" | "active">>;

export const skillsService = {
  async listCategories(): Promise<SkillCategory[]> {
    const { data, error } = await getSupabaseClient()
      .from("skill_categories")
      .select("*")
      .order("name");
    throwIfError(error);
    return data ?? [];
  },

  async listActiveSkills(categoryId?: string): Promise<Skill[]> {
    let query = getSupabaseClient().from("skills").select("*").eq("active", true).order("name");
    if (categoryId) query = query.eq("category_id", categoryId);
    const { data, error } = await query;
    throwIfError(error);
    return data ?? [];
  },

  async listOffered(userId: string): Promise<OfferedSkill[]> {
    const { data, error } = await getSupabaseClient()
      .from("offered_skills")
      .select("*")
      .eq("user_id", userId)
      .eq("active", true)
      .order("id");
    throwIfError(error);
    return data ?? [];
  },

  async createOffered(userId: string, input: OfferedSkillInput): Promise<OfferedSkill> {
    const { data, error } = await getSupabaseClient()
      .from("offered_skills")
      .insert({ ...input, user_id: userId })
      .select("*")
      .single();
    throwIfError(error);
    return requireData(data, "Creating the offered skill returned no row.");
  },

  async updateOffered(id: string, changes: Partial<OfferedSkillInput>): Promise<OfferedSkill> {
    const { data, error } = await getSupabaseClient()
      .from("offered_skills")
      .update(changes)
      .eq("id", id)
      .select("*")
      .single();
    throwIfError(error);
    return requireData(data, "Updating the offered skill returned no row; it may be missing or access may be denied.");
  },

  async deleteOffered(id: string): Promise<void> {
    const { error } = await getSupabaseClient().from("offered_skills").delete().eq("id", id);
    throwIfError(error);
  },

  async listGoals(userId: string): Promise<LearningGoal[]> {
    const { data, error } = await getSupabaseClient()
      .from("learning_goals")
      .select("*")
      .eq("user_id", userId)
      .eq("active", true)
      .order("id");
    throwIfError(error);
    return data ?? [];
  },

  async createGoal(userId: string, input: LearningGoalInput): Promise<LearningGoal> {
    const { data, error } = await getSupabaseClient()
      .from("learning_goals")
      .insert({ ...input, user_id: userId })
      .select("*")
      .single();
    throwIfError(error);
    return requireData(data, "Creating the learning goal returned no row.");
  },

  async updateGoal(id: string, changes: Partial<LearningGoalInput>): Promise<LearningGoal> {
    const { data, error } = await getSupabaseClient()
      .from("learning_goals")
      .update(changes)
      .eq("id", id)
      .select("*")
      .single();
    throwIfError(error);
    return requireData(data, "Updating the learning goal returned no row; it may be missing or access may be denied.");
  },

  async deleteGoal(id: string): Promise<void> {
    const { error } = await getSupabaseClient().from("learning_goals").delete().eq("id", id);
    throwIfError(error);
  },
};

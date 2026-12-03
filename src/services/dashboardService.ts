import { profileService } from "./profileService";
import { skillsService } from "./skillsService";
import { exchangeService } from "./exchangeService";
import { notificationService } from "./notificationService";
import type { Exchange, LearningGoal, Notification, OfferedSkill, Profile } from "../types/database";

export type DashboardData = {
  profile: Profile | null;
  offeredSkills: OfferedSkill[];
  learningGoals: LearningGoal[];
  exchanges: Exchange[];
  unreadNotifications: Notification[];
};

export const dashboardService = {
  async getForUser(userId: string): Promise<DashboardData> {
    const [profile, offeredSkills, learningGoals, exchanges, unreadNotifications] = await Promise.all([
      profileService.getById(userId),
      skillsService.listOffered(userId),
      skillsService.listGoals(userId),
      exchangeService.listForUser(userId),
      notificationService.listForUser(userId, { unreadOnly: true, limit: 20 }),
    ]);
    return { profile, offeredSkills, learningGoals, exchanges, unreadNotifications };
  },
};

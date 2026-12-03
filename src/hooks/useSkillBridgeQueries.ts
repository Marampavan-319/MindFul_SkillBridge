import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "../services/dashboardService";
import { discoveryService } from "../services/discoveryService";
import { exchangeService } from "../services/exchangeService";
import { notificationService } from "../services/notificationService";
import { profileService } from "../services/profileService";
import { skillsService } from "../services/skillsService";

export const skillBridgeQueryKeys = {
  dashboard: (userId: string) => ["dashboard", userId] as const,
  profile: (userId: string) => ["profile", userId] as const,
  offers: (userId: string) => ["offered-skills", userId] as const,
  goals: (userId: string) => ["learning-goals", userId] as const,
  exchanges: (userId: string) => ["exchanges", userId] as const,
  notifications: (userId: string) => ["notifications", userId] as const,
  discovery: (currentUserId: string, text = "") => ["discovery", currentUserId, text] as const,
};

export function useDashboard(userId: string | undefined) {
  return useQuery({
    queryKey: skillBridgeQueryKeys.dashboard(userId ?? ""),
    queryFn: () => dashboardService.getForUser(userId!),
    enabled: Boolean(userId),
  });
}

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: skillBridgeQueryKeys.profile(userId ?? ""),
    queryFn: () => profileService.getById(userId!),
    enabled: Boolean(userId),
  });
}

export function useOfferedSkills(userId: string | undefined) {
  return useQuery({
    queryKey: skillBridgeQueryKeys.offers(userId ?? ""),
    queryFn: () => skillsService.listOffered(userId!),
    enabled: Boolean(userId),
  });
}

export function useLearningGoals(userId: string | undefined) {
  return useQuery({
    queryKey: skillBridgeQueryKeys.goals(userId ?? ""),
    queryFn: () => skillsService.listGoals(userId!),
    enabled: Boolean(userId),
  });
}

export function useExchanges(userId: string | undefined) {
  return useQuery({
    queryKey: skillBridgeQueryKeys.exchanges(userId ?? ""),
    queryFn: () => exchangeService.listForUser(userId!),
    enabled: Boolean(userId),
  });
}

export function useNotifications(userId: string | undefined, unreadOnly = false) {
  return useQuery({
    queryKey: [...skillBridgeQueryKeys.notifications(userId ?? ""), unreadOnly],
    queryFn: () => notificationService.listForUser(userId!, { unreadOnly }),
    enabled: Boolean(userId),
  });
}

export function useDiscovery(currentUserId: string | undefined, text = "") {
  return useQuery({
    queryKey: skillBridgeQueryKeys.discovery(currentUserId ?? "", text),
    queryFn: () => discoveryService.searchProfiles({ currentUserId, text }),
    enabled: Boolean(currentUserId),
  });
}

export function useSkillCatalog(categoryId?: string) {
  return useQuery({
    queryKey: ["skills", "active", categoryId ?? "all"],
    queryFn: () => skillsService.listActiveSkills(categoryId),
  });
}

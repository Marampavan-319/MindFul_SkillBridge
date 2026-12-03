export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProfileVisibility = "public" | "members" | "private";

export type Profile = {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  avatar_path: string | null;
  visibility: ProfileVisibility;
  discoverable: boolean;
  timezone: string | null;
  created_at: string;
  updated_at: string;
};

export type SkillCategory = {
  id: string;
  name: string;
  slug: string;
};

export type Skill = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  active: boolean;
};

export type OfferedSkill = {
  id: string;
  user_id: string;
  skill_id: string;
  proficiency: string;
  description: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type LearningGoal = {
  id: string;
  user_id: string;
  skill_id: string;
  goal: string;
  proficiency: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type ExchangeStatus =
  | "requested"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "active"
  | "completion_requested"
  | "completed";

export type Exchange = {
  id: string;
  requester_id: string;
  recipient_id: string;
  status: ExchangeStatus;
  request_message: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
};

export type ExchangeSkill = {
  id: string;
  exchange_id: string;
  owner_id: string;
  skill_id: string;
};

export type ExchangeEventType = "request_created" | "status_changed";

export type ExchangeEvent = {
  id: string;
  exchange_id: string;
  actor_id: string | null;
  event_type: ExchangeEventType;
  from_status: ExchangeStatus | null;
  to_status: ExchangeStatus | null;
  created_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  read_at: string | null;
  created_at: string;
};

export type UserRoleName = "member" | "admin" | "support" | "moderator";

export type UserRole = {
  user_id: string;
  role: UserRoleName;
  created_at: string;
  granted_by: string | null;
};

export type DiscoverableProfile = Pick<
  Profile,
  "id" | "username" | "display_name" | "bio" | "avatar_path" | "timezone"
>;

type TableShape<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type ViewShape<Row> = {
  Row: Row;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: TableShape<
        Profile,
        Pick<Profile, "id" | "username" | "display_name"> &
          Partial<Omit<Profile, "id" | "username" | "display_name">>,
        Partial<Omit<Profile, "id" | "created_at" | "updated_at">>
      >;
      skill_categories: TableShape<
        SkillCategory,
        Pick<SkillCategory, "name" | "slug"> & Partial<Pick<SkillCategory, "id">>,
        Partial<Omit<SkillCategory, "id">>
      >;
      skills: TableShape<
        Skill,
        Pick<Skill, "name" | "slug"> & Partial<Omit<Skill, "name" | "slug">>,
        Partial<Omit<Skill, "id">>
      >;
      offered_skills: TableShape<
        OfferedSkill,
        Pick<OfferedSkill, "user_id" | "skill_id" | "proficiency"> &
          Partial<Pick<OfferedSkill, "id" | "description" | "active">>,
        Partial<Pick<OfferedSkill, "skill_id" | "proficiency" | "description" | "active">>
      >;
      learning_goals: TableShape<
        LearningGoal,
        Pick<LearningGoal, "user_id" | "skill_id" | "goal"> &
          Partial<Pick<LearningGoal, "id" | "proficiency" | "active">>,
        Partial<Pick<LearningGoal, "skill_id" | "goal" | "proficiency" | "active">>
      >;
      exchanges: TableShape<
        Exchange,
        never,
        never
      >;
      exchange_skills: TableShape<
        ExchangeSkill,
        never,
        never
      >;
      exchange_events: TableShape<
        ExchangeEvent,
        Pick<ExchangeEvent, "exchange_id" | "event_type"> &
          Partial<Pick<ExchangeEvent, "id" | "actor_id" | "from_status" | "to_status">>,
        never
      >;
      notifications: TableShape<
        Notification,
        Pick<Notification, "user_id" | "type" | "title"> &
          Partial<Pick<Notification, "id" | "body" | "read_at">>,
        { read_at?: string | null }
      >;
      user_roles: TableShape<
        UserRole,
        Pick<UserRole, "user_id" | "role"> & Partial<Pick<UserRole, "created_at" | "granted_by">>,
        never
      >;
    };
    Views: {
      discoverable_profiles: ViewShape<DiscoverableProfile>;
    };
    Functions: {
      create_exchange_request: {
        Args: {
          p_recipient_id: string;
          p_request_message: string | null;
          p_requested_skill_ids: string[];
          p_offered_skill_ids: string[];
        };
        Returns: string;
      };
      accept_exchange_request: {
        Args: { p_exchange_id: string };
        Returns: unknown;
      };
      reject_exchange_request: {
        Args: { p_exchange_id: string };
        Returns: unknown;
      };
      cancel_exchange_request: {
        Args: { p_exchange_id: string };
        Returns: unknown;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

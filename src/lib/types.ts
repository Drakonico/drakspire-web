export type MemberSource = "jira_group" | "config_fallback";

export interface Member {
  account_id: string;
  display_name: string;
  avatar_url?: string;
}

export interface MembersResponse {
  source: MemberSource;
  members: Member[];
}

export interface ActiveTask {
  key: string;
  summary: string;
  status: string;
  url: string;
  priority: string;
  issue_type: string;
  category_id?: string;
  category_name?: string;
  filter_name?: string;
}

export type AssignmentStatus = "unassigned" | "assigned_to_user";

export interface Recommendation {
  key: string;
  summary: string;
  url: string;
  category_id: string;
  category_name: string;
  filter_name: string;
  estimate_hours: number;
  estimate_is_default: boolean;
  assignment_status: AssignmentStatus;
  priority: string;
  issue_type: string;
  status: string;
}

export type CategoryOutcome =
  "selected" | "quota_exhausted" | "no_candidates" | "not_evaluated";

export type FilterOutcome = "selected" | "no_candidates" | "not_evaluated";

export interface CategoryFilterLink {
  id?: string;
  name: string;
  jira_filter_id: number;
  priority?: number;
  url: string;
  outcome?: FilterOutcome;
}

export type StatusCategory = "in_progress" | "done";

export interface QuotaIssue {
  key: string;
  summary: string;
  status: string;
  status_category?: StatusCategory;
  url: string;
  filter_name?: string;
  quota_hours: number;
  estimate_is_default: boolean;
  time_spent_hours: number | null;
}

export interface CategoryEvaluation {
  category_id: string;
  category_name: string;
  priority?: number;
  max_capacity_percent: number | null;
  limit_hours: number | null;
  consumed_hours: number | null;
  is_exhausted: boolean;
  outcome: CategoryOutcome;
  filters?: CategoryFilterLink[];
  quota_issues?: QuotaIssue[];
}

export type RecommendationStatus = "recommended" | "empty_backlog";

export interface RecommendationResponse {
  status: RecommendationStatus;
  account_id: string;
  active_tasks: ActiveTask[];
  recommendation: Recommendation | null;
  upcoming_tasks: Recommendation[];
  category_evaluations: CategoryEvaluation[];
}

export interface ApiErrorDetails {
  filter_id?: number;
  filter_name?: string;
  jira_messages?: string[];
  jira_status?: number;
}

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetails;
  };
}

export class ApiClientError extends Error {
  readonly code: string;
  readonly status?: number;
  readonly details?: ApiErrorDetails;

  constructor(
    code: string,
    message: string,
    status?: number,
    details?: ApiErrorDetails,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

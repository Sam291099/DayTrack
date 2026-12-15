
export type ActivityPriority = "LOW" | "MEDIUM" | "HIGH";

export type ActivityStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED";

export interface Activity {
  id: number;
  categoryId: number;
  title: string;
  description: string | null;
  activityDate: string;
  priority: ActivityPriority;
  status: ActivityStatus;
}

export interface ActivityRequest {
  categoryId: number;
  title: string;
  description: string;
  activityDate: string;
  priority: ActivityPriority;
  status: ActivityStatus;
}

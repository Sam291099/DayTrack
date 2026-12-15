
export interface DailyReport {
  date: string;
  totalActivities: number;
  completedActivities: number;
  trackedSeconds: number;
}

export interface CategoryReport {
  categoryName: string;
  totalActivities: number;
  completedActivities: number;
}

export interface Report {
  startDate: string;
  endDate: string;
  totalActivities: number;
  completedActivities: number;
  pendingActivities: number;
  inProgressActivities: number;
  totalTrackedSeconds: number;
  completionPercentage: number;
  dailyReports: DailyReport[];
  categoryReports: CategoryReport[];
}

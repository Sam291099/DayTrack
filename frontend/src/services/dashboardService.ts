
import api from "./api";

export interface DashboardSummary {
  totalActivities: number;
  completedActivities: number;
  pendingActivities: number;
  inProgressActivities: number;
  totalTrackedSeconds: number;
  totalGoals: number;
  completedGoals: number;
  goalCompletionPercentage: number;
}

export interface DailyProductivity {
  [key: string]: unknown;
}

export interface WeeklyDashboard {
  weekStart: string;
  weekEnd: string;
  dailyProductivity: DailyProductivity[];
}

export const dashboardService = {
  getSummary: async (): Promise<DashboardSummary> => {
    const response = await api.get<DashboardSummary>(
      "/dashboard/summary"
    );
    return response.data;
  },

  getWeekly: async (): Promise<WeeklyDashboard> => {
    const response = await api.get<WeeklyDashboard>(
      "/dashboard/weekly"
    );
    return response.data;
  },
};


import api from "./api";
import type { Activity, ActivityRequest } from "../types/activity";

export const activityService = {
  getAll: async (): Promise<Activity[]> => {
    const response = await api.get<Activity[]>("/activities");
    return response.data;
  },

  create: async (data: ActivityRequest): Promise<Activity> => {
    const response = await api.post<Activity>("/activities", data);
    return response.data;
  },

  update: async (
    id: number,
    data: ActivityRequest
  ): Promise<Activity> => {
    const response = await api.put<Activity>(`/activities/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/activities/${id}`);
  },
};

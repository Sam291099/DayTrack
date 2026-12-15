
import api from "./api";
import type { Goal, GoalRequest } from "../types/goal";

const goalService = {
  getAll: () => api.get<Goal[]>("/goals"),

  getByDate: (date: string) =>
    api.get<Goal[]>(`/goals/date/${date}`),

  create: (data: GoalRequest) =>
    api.post<Goal>("/goals", data),

  update: (id: number, data: GoalRequest) =>
    api.put<Goal>(`/goals/${id}`, data),

  delete: (id: number) =>
    api.delete(`/goals/${id}`),
};

export default goalService;

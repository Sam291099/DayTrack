import api from "./api";
import type { Category, CategoryRequest } from "../types/category";

export const categoryService = {
  getAll: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>("/categories");
    return response.data;
  },

  create: async (data: CategoryRequest): Promise<Category> => {
    const response = await api.post<Category>("/categories", data);
    return response.data;
  },

  update: async (
    id: number,
    data: CategoryRequest
  ): Promise<Category> => {
    const response = await api.put<Category>(`/categories/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};
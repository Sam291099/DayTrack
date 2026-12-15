
import api from "./api";
import type {
  Notification,
  UnreadNotificationResponse,
} from "../types/notification";

const notificationService = {
  getAll: () => api.get<Notification[]>("/notifications"),

  getUnreadCount: () =>
    api.get<UnreadNotificationResponse>("/notifications/unread-count"),

  markAsRead: (id: number) =>
    api.patch<Notification>(`/notifications/${id}/read`),

  markAllAsRead: () =>
    api.patch("/notifications/read-all"),

  delete: (id: number) =>
    api.delete(`/notifications/${id}`),
};

export default notificationService;

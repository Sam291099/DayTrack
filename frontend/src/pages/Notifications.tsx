import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  RefreshCw,
  Mail,
} from "lucide-react";

import notificationService from "../services/notificationService";
import type { Notification } from "../types/notification";

function formatNotificationDate(date: string) {
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filter, setFilter] = useState<"ALL" | "UNREAD" | "READ">("ALL");

  async function loadNotifications() {
    try {
      setError("");

      const [notificationResponse, unreadResponse] = await Promise.all([
        notificationService.getAll(),
        notificationService.getUnreadCount(),
      ]);

      setNotifications(notificationResponse.data);
      setUnreadCount(unreadResponse.data.unreadCount);
    } catch {
      setError(
        "Unable to load notifications. Please check your login session and backend."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchNotifications() {
      try {
        const [notificationResponse, unreadResponse] = await Promise.all([
          notificationService.getAll(),
          notificationService.getUnreadCount(),
        ]);

        if (!cancelled) {
          setNotifications(notificationResponse.data);
          setUnreadCount(unreadResponse.data.unreadCount);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError(
            "Unable to load notifications. Please check your login session and backend."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchNotifications();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleMarkAsRead(id: number) {
    try {
      setBusyId(id);
      setError("");
      setSuccess("");

      await notificationService.markAsRead(id);
      await loadNotifications();

      setSuccess("Notification marked as read.");
    } catch {
      setError("Unable to update this notification.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkAllAsRead() {
    try {
      setMarkingAll(true);
      setError("");
      setSuccess("");

      await notificationService.markAllAsRead();
      await loadNotifications();

      setSuccess("All notifications marked as read.");
    } catch {
      setError("Unable to mark all notifications as read.");
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmed) return;

    try {
      setBusyId(id);
      setError("");
      setSuccess("");

      await notificationService.delete(id);
      await loadNotifications();

      setSuccess("Notification deleted successfully.");
    } catch {
      setError("Unable to delete this notification.");
    } finally {
      setBusyId(null);
    }
  }

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "UNREAD") return !notification.read;
    if (filter === "READ") return notification.read;
    return true;
  });

  return (
    <div className="notifications-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">UPDATES</p>
          <h1>Notifications</h1>
          <p className="muted">
            Stay informed about your DayTrack activity.
          </p>
        </div>

        <button
          className="secondary-button"
          type="button"
          onClick={() => {
            setLoading(true);
            void loadNotifications();
          }}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="notification-summary-grid">
        <div className="dashboard-panel notification-summary-card">
          <Bell size={23} />
          <div>
            <p className="muted">Total Notifications</p>
            <h2>{notifications.length}</h2>
          </div>
        </div>

        <div className="dashboard-panel notification-summary-card">
          <Mail size={23} />
          <div>
            <p className="muted">Unread Notifications</p>
            <h2>{unreadCount}</h2>
          </div>
        </div>
      </div>

      <section className="dashboard-panel">
        <div className="panel-heading notification-list-heading">
          <div>
            <h2>Your Notifications</h2>
            <p className="muted">
              {unreadCount === 0
                ? "You're all caught up."
                : `You have ${unreadCount} unread notification(s).`}
            </p>
          </div>

          <button
            className="secondary-button"
            type="button"
            onClick={handleMarkAllAsRead}
            disabled={markingAll || unreadCount === 0 || loading}
          >
            <CheckCheck size={16} />
            {markingAll ? "Updating..." : "Mark all as read"}
          </button>
        </div>

        <div className="notification-filters">
          <button
            type="button"
            className={`notification-filter ${filter === "ALL" ? "active" : ""}`}
            onClick={() => setFilter("ALL")}
          >
            All
          </button>

          <button
            type="button"
            className={`notification-filter ${filter === "UNREAD" ? "active" : ""}`}
            onClick={() => setFilter("UNREAD")}
          >
            Unread
          </button>

          <button
            type="button"
            className={`notification-filter ${filter === "READ" ? "active" : ""}`}
            onClick={() => setFilter("READ")}
          >
            Read
          </button>
        </div>

        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">{success}</p>}

        {loading ? (
          <p className="muted">Loading notifications...</p>
        ) : filteredNotifications.length === 0 ? (
          <div className="empty-state">
            <Bell size={34} />
            <h3>No notifications found</h3>
            <p className="muted">
              {filter === "UNREAD"
                ? "You have no unread notifications."
                : filter === "READ"
                  ? "You have no read notifications."
                  : "Notifications will appear here when available."}
            </p>
          </div>
        ) : (
          <div className="notification-list">
            {filteredNotifications.map((notification) => (
              <article
                className={`notification-item ${
                  notification.read ? "read" : "unread"
                }`}
                key={notification.id}
              >
                <div className="notification-icon">
                  <Bell size={19} />
                </div>

                <div className="notification-details">
                  <div className="notification-title-row">
                    <h3>{notification.title}</h3>
                    {!notification.read && (
                      <span className="unread-indicator">Unread</span>
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <div className="notification-meta">
                    <span>{notification.type}</span>
                    <span>
                      {formatNotificationDate(notification.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="notification-actions">
                  {!notification.read && (
                    <button
                      className="notification-action-button"
                      type="button"
                      title="Mark as read"
                      disabled={busyId === notification.id}
                      onClick={() => handleMarkAsRead(notification.id)}
                    >
                      <Check size={17} />
                    </button>
                  )}

                  <button
                    className="notification-action-button delete"
                    type="button"
                    title="Delete notification"
                    disabled={busyId === notification.id}
                    onClick={() => handleDelete(notification.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
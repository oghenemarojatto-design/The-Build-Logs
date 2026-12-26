import { useEffect, useState } from "react";
import DashboardLayout from "../components/Dashboard/DashboardLayout";
import api from "../services/api";
import "./NotificationsPage.css";

interface Notification {
  id: number;
  sender: string;
  post_id: number;
  post_title: string;
  type: "like" | "comment";
  message: string;
  is_read: boolean;
  created_at: string;
}

interface NotificationResponse {
  notifications: Notification[];
  unread_count: number;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<NotificationResponse>(
        "/notifications/"
      );

      setNotifications(response.data.notifications);
      setUnreadCount(response.data.unread_count);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
      setError("Unable to load notifications. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id: number) => {
    try {
      await api.post(`/notifications/${id}/read/`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === id
            ? { ...notification, is_read: true }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.post("/notifications/read-all/");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          is_read: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  };

  const formatTime = (date: string) => {
    const notificationDate = new Date(date);
    const now = new Date();

    const difference = Math.floor(
      (now.getTime() - notificationDate.getTime()) / 1000
    );

    if (difference < 60) return "Just now";
    if (difference < 3600)
      return `${Math.floor(difference / 60)} minutes ago`;
    if (difference < 86400)
      return `${Math.floor(difference / 3600)} hours ago`;
    if (difference < 172800) return "Yesterday";

    return notificationDate.toLocaleDateString();
  };

  return (
    <DashboardLayout title="Notifications">
      <div className="notifications-page">
        <div className="page-header">
          <div>
            <h1>Notifications</h1>
            <p>
              {unreadCount > 0
                ? `${unreadCount} unread notifications`
                : "You're all caught up"}
            </p>
          </div>

          <button
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            Mark All Read
          </button>
        </div>

        {loading ? (
          <div className="notification-message">
            Loading notifications...
          </div>
        ) : error ? (
          <div className="notification-message">
            <p>{error}</p>
            <button onClick={fetchNotifications}>Try Again</button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="notification-message">
            <h3>No notifications yet</h3>
            <p>
              When someone likes or comments on your posts,
              you'll see their notifications here.
            </p>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map((item) => (
              <div
                className={`notification-card ${
                  item.is_read ? "read" : "unread"
                }`}
                key={item.id}
                onClick={() => {
                  if (!item.is_read) markAsRead(item.id);
                }}
              >
                <div className="notification-dot"></div>

                <div className="notification-content">
                  <h3>{item.message}</h3>

                  <p>
                    {item.post_title} · {formatTime(item.created_at)}
                  </p>
                </div>

                {!item.is_read && (
                  <span className="unread-label">New</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
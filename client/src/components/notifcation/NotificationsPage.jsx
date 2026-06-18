import React, { useCallback, useEffect, useState } from "react";
import {
  Bell,
  BellSlash,
  Check2All,
  JournalCheck,
  Megaphone,
  X,
} from "react-bootstrap-icons";
import {
  getUnreadNotifications,
  markNotificationsAsRead,
} from "../../redux/api";

const formatTimeAgo = (dateStr) => {
  const date = new Date(dateStr);
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
};

const getNotificationIcon = (message = "") => {
  const text = message.toLowerCase();
  if (text.includes("test") || text.includes("exam")) return JournalCheck;
  if (text.includes("quiz")) return JournalCheck;
  return Megaphone;
};

const NotificationsPage = ({ closePopup, onUnreadChange }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const userId = localStorage.getItem("userDetail") || "";

  const loadNotifications = useCallback(async () => {
    if (!userId) {
      setNotifications([]);
      onUnreadChange?.(0);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data } = await getUnreadNotifications(userId);
      const list = Array.isArray(data) ? data : [];
      setNotifications(list);
      onUnreadChange?.(list.length);
    } catch {
      setNotifications([]);
      onUnreadChange?.(0);
    } finally {
      setLoading(false);
    }
  }, [userId, onUnreadChange]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    if (!userId) return;
    try {
      await markNotificationsAsRead(userId);
      setNotifications([]);
      onUnreadChange?.(0);
    } catch (error) {
      console.error("Error marking notifications as read", error);
    }
  };

  return (
    <div className="vqb-notify">
      <div className="vqb-notify__header">
        <div className="vqb-notify__header-title">
          <Bell />
          <div>
            <h3>Notifications</h3>
            <span>
              {notifications.length
                ? `${notifications.length} unread`
                : "You're all caught up"}
            </span>
          </div>
        </div>
        <button
          type="button"
          className="vqb-notify__close"
          onClick={closePopup}
          aria-label="Close notifications"
        >
          <X />
        </button>
      </div>

      <div className="vqb-notify__body">
        {loading ? (
          <div className="vqb-notify__state">
            <div className="vqb-notify__loader" />
            <p>Loading notifications…</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="vqb-notify__state">
            <span className="vqb-notify__empty-icon">
              <BellSlash />
            </span>
            <p>No new notifications</p>
            <span>We'll let you know when something arrives</span>
          </div>
        ) : (
          <ul className="vqb-notify__list">
            {notifications.map((notif) => {
              const Icon = getNotificationIcon(notif.message);
              return (
                <li key={notif._id} className="vqb-notify__item">
                  <span className="vqb-notify__item-icon">
                    <Icon />
                  </span>
                  <div className="vqb-notify__item-content">
                    <p>{notif.message}</p>
                    <time dateTime={notif.createdAt}>
                      {formatTimeAgo(notif.createdAt)}
                    </time>
                  </div>
                  <span className="vqb-notify__dot" aria-hidden="true" />
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {notifications.length > 0 && (
        <div className="vqb-notify__footer">
          <button
            type="button"
            className="vqb-notify__mark-read"
            onClick={handleMarkAllRead}
          >
            <Check2All />
            Mark all as read
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;

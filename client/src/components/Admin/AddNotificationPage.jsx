import React, { useState } from "react";
import { useDispatch } from "react-redux";
import {
  BellFill,
  Send,
  CheckCircle,
  ExclamationCircle,
  Lightning,
  People,
  Megaphone,
} from "react-bootstrap-icons";
import { addNotification } from "../../redux/userSclice";

const AddNotificationPage = () => {
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [sending, setSending] = useState(false);
  const dispatch = useDispatch();

  const userId = localStorage.getItem("userDetail");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!message.trim()) {
      setError("Message is required");
      return;
    }

    const payload = {
      userId: userId,
      message: message.trim(),
    };

    try {
      setSending(true);
      await dispatch(addNotification(payload)).unwrap();
      setMessage("");
      setError(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    } catch {
      setError("Failed to add notification");
      setSuccess(false);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="admin-support-page">
      <div className="admin-support-hero">
        <div className="admin-support-hero__content">
          <div className="admin-support-hero__icon">
            <BellFill size={32} />
          </div>
          <div>
            <h2 className="admin-support-hero__title">Notification Center</h2>
            <p>
              Broadcast announcements to all students. Messages appear instantly
              on their notification bell in the navbar.
            </p>
          </div>
        </div>

        <div className="admin-support-hero__metrics">
          <div className="admin-metric-card">
            <Lightning className="admin-metric-card__icon" />
            <span className="admin-metric-card__value">Instant</span>
            <span className="admin-metric-card__label">Delivery</span>
          </div>
          <div className="admin-metric-card">
            <People className="admin-metric-card__icon" />
            <span className="admin-metric-card__value">All</span>
            <span className="admin-metric-card__label">Students</span>
          </div>
          <div className="admin-metric-card admin-metric-card--highlight">
            <Megaphone className="admin-metric-card__icon" />
            <span className="admin-metric-card__value">Live</span>
            <span className="admin-metric-card__label">Bell badge</span>
          </div>
        </div>
      </div>

      <div className="chat-box admin-notify-card">
        <div className="chat-box__header">
          <div className="chat-box__header-glow" aria-hidden="true" />
          <div className="chat-box__header-info">
            <div className="chat-box__header-icon">
              <BellFill size={22} />
            </div>
            <div>
              <h3 className="chat-box__title">Create Notification</h3>
              <span className="chat-box__subtitle">
                <span className="chat-box__online" />
                Students get your alert instantly
              </span>
            </div>
          </div>
        </div>

        <div className="chat-box__stats">
          <span className="chat-stat-pill">
            <BellFill />
            <strong>Bell</strong> icon update
          </span>
          <span className="chat-stat-pill chat-stat-pill--accent">
            <People />
            <strong>All</strong> students
          </span>
        </div>

        <form onSubmit={handleSubmit} className="admin-notify-card__form">
          <div className="admin-notify-card__body">
            {success && (
              <div className="admin-notify-alert admin-notify-alert--success">
                <CheckCircle />
                Notification sent — students will see it on their bell icon.
              </div>
            )}
            {error && (
              <div className="admin-notify-alert admin-notify-alert--error">
                <ExclamationCircle />
                {error}
              </div>
            )}

            <label htmlFor="message" className="admin-notify-card__label">
              Message
            </label>
            <textarea
              id="message"
              className="admin-notify-card__textarea"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError(null);
              }}
              rows="5"
              placeholder="Write your announcement here…"
              disabled={sending}
            />
          </div>

          <div className="chat-box__footer admin-notify-card__footer">
            <span className="admin-notify-card__hint">
              {message.length} character{message.length !== 1 ? "s" : ""}
            </span>
            <button
              type="submit"
              className="admin-notify-card__submit"
              disabled={sending || !message.trim()}
            >
              <Send />
              {sending ? "Sending…" : "Send notification"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddNotificationPage;

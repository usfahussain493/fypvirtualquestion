import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { sendMessage, fetchMessages } from "../../redux/api";
import { useSelector } from "react-redux";
import {
  X,
  Send,
  Headset,
  PersonCircle,
  Check2All,
  Lightning,
} from "react-bootstrap-icons";

const QUICK_PROMPTS = [
  "How do I start a test?",
  "I need help with my account",
  "Question about my results",
];

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

const formatDayLabel = (dateStr) => {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
};

const ChatBox = ({ variant = "student", onClose }) => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const user = useSelector((state) => state.auth.user);
  const isAdminView = variant === "admin";

  const senderRole = isAdminView ? "admin" : user?.role || "student";

  const senderName =
    user?.username ||
    user?.email?.split("@")[0] ||
    (isAdminView ? "Admin" : "Student");

  const stats = useMemo(() => {
    const students = new Set(
      messages.filter((m) => m.role === "student").map((m) => m.name)
    );
    return {
      total: messages.length,
      students: students.size,
      fromAdmin: messages.filter((m) => m.role === "admin").length,
    };
  }, [messages]);

  const loadMessages = useCallback(async () => {
    try {
      const response = await fetchMessages();
      const sorted = [...(response.data || [])].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );
      setMessages(sorted);
    } catch (error) {
      console.error("Failed to fetch messages:", error);
    }
  }, []);

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 8000);
    return () => clearInterval(interval);
  }, [loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (text) => {
    const content = (text || message).trim();
    if (!content || sending) return;

    setSending(true);
    try {
      const response = await sendMessage({
        content,
        role: senderRole,
        name: senderName,
      });
      setMessages((prev) => [...prev, response.data]);
      setMessage("");
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const isOwnMessage = (msg) => {
    if (isAdminView) return msg.role === "admin";
    return msg.role === "student" && msg.name === senderName;
  };

  let lastDayLabel = "";

  return (
    <div
      className={`chat-box chat-box--animate ${isAdminView ? "chat-box--admin" : "chat-box--student"}`}
    >
      <div className="chat-box__header">
        <div className="chat-box__header-glow" aria-hidden="true" />
        <div className="chat-box__header-info">
          <span className="chat-box__header-icon">
            {isAdminView ? <Headset size={22} /> : <PersonCircle size={22} />}
          </span>
          <div>
            <h4 className="chat-box__title">
              {isAdminView ? "Support Inbox" : "Live Support"}
            </h4>
            <small className="chat-box__subtitle">
              <span className="chat-box__online" />
              {isAdminView
                ? "Students get your replies instantly"
                : `Hi ${senderName} — we're here to help`}
            </small>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            className="chat-box__close"
            onClick={onClose}
            aria-label="Close chat"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {isAdminView && messages.length > 0 && (
        <div className="chat-box__stats">
          <span className="chat-stat-pill">
            <strong>{stats.total}</strong> messages
          </span>
          <span className="chat-stat-pill">
            <strong>{stats.students}</strong> students
          </span>
          <span className="chat-stat-pill chat-stat-pill--accent">
            <strong>{stats.fromAdmin}</strong> replies sent
          </span>
        </div>
      )}

      <div className="chat-box__body">
        {messages.length === 0 ? (
          <div className="chat-box__empty">
            <div className="chat-box__empty-visual">
              <Headset size={36} />
            </div>
            <h5>Start a conversation</h5>
            <p>
              {isAdminView
                ? "When students use the Help button on their dashboard, messages appear here."
                : "Our team typically replies quickly. Pick a topic or type your own message."}
            </p>
            {!isAdminView && (
              <div className="chat-quick-prompts">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="chat-quick-prompt"
                    onClick={() => handleSendMessage(prompt)}
                  >
                    <Lightning size={12} />
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="chat-box__messages">
            {messages.map((msg) => {
              const own = isOwnMessage(msg);
              const dayLabel = formatDayLabel(msg.createdAt);
              let showDay = false;
              if (dayLabel !== lastDayLabel) {
                lastDayLabel = dayLabel;
                showDay = true;
              }

              return (
                <React.Fragment key={msg._id}>
                  {showDay && (
                    <div className="chat-day-divider">
                      <span>{dayLabel}</span>
                    </div>
                  )}
                  <div
                    className={`chat-bubble-row ${own ? "chat-bubble-row--own" : "chat-bubble-row--other"}`}
                  >
                    <div
                      className={`chat-avatar ${msg.role === "admin" ? "chat-avatar--admin" : "chat-avatar--student"}`}
                    >
                      {getInitials(msg.name)}
                    </div>
                    <div
                      className={`chat-bubble ${own ? "chat-bubble--own" : "chat-bubble--other"}`}
                    >
                      <span className="chat-bubble__name">
                        {msg.name}
                        <span className="chat-bubble__role">
                          {msg.role === "admin" ? "Support Team" : "Student"}
                        </span>
                      </span>
                      <p className="chat-bubble__text">{msg.content}</p>
                      <div className="chat-bubble__meta">
                        <time>
                          {new Date(msg.createdAt).toLocaleString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </time>
                        {own && <Check2All size={12} className="chat-bubble__read" />}
                      </div>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
            {sending && (
              <div className="chat-typing">
                <span />
                <span />
                <span />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="chat-box__footer">
        <input
          type="text"
          className="chat-box__input"
          placeholder={
            isAdminView
              ? "Write a friendly reply..."
              : "Ask us anything..."
          }
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!user && !isAdminView}
        />
        <button
          type="button"
          className={`chat-box__send ${sending ? "chat-box__send--loading" : ""}`}
          onClick={() => handleSendMessage()}
          disabled={sending || !message.trim()}
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default ChatBox;

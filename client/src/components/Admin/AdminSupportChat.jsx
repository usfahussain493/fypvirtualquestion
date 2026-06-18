import React, { useEffect, useState } from "react";
import ChatBox from "../support/ChatBox";
import { Headset, Inbox, People, ChatSquareText } from "react-bootstrap-icons";
import { fetchMessages } from "../../redux/api";

const AdminSupportChat = () => {
  const [stats, setStats] = useState({ total: 0, students: 0 });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchMessages();
        const msgs = res.data || [];
        const students = new Set(
          msgs.filter((m) => m.role === "student").map((m) => m.name)
        );
        setStats({ total: msgs.length, students: students.size });
      } catch {
        /* ignore */
      }
    };
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="admin-support-page">
      <div className="admin-support-hero">
        <div className="admin-support-hero__content">
          <div className="admin-support-hero__icon">
            <Headset size={32} />
          </div>
          <div>
            <h2 className="admin-support-hero__title">Student Support Center</h2>
            <p>
              Answer questions from students in real time. Messages sync with the
              Help chat on their home page.
            </p>
          </div>
        </div>
        <div className="admin-support-hero__metrics">
          <div className="admin-metric-card">
            <Inbox className="admin-metric-card__icon" />
            <span className="admin-metric-card__value">{stats.total}</span>
            <span className="admin-metric-card__label">Total messages</span>
          </div>
          <div className="admin-metric-card">
            <People className="admin-metric-card__icon" />
            <span className="admin-metric-card__value">{stats.students}</span>
            <span className="admin-metric-card__label">Students helped</span>
          </div>
          <div className="admin-metric-card admin-metric-card--highlight">
            <ChatSquareText className="admin-metric-card__icon" />
            <span className="admin-metric-card__value">Live</span>
            <span className="admin-metric-card__label">Inbox status</span>
          </div>
        </div>
      </div>
      <ChatBox variant="admin" />
    </div>
  );
};

export default AdminSupportChat;

import React, { useState, useEffect } from "react";
import { ChatDots, X } from "react-bootstrap-icons";
import { useSelector } from "react-redux";
import ChatBox from "./ChatBox";

const ChatIcon = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const user = useSelector((state) => state.auth.user);
  const token = useSelector((state) => state.auth.token);
  const role = user?.role;

  useEffect(() => {
    const openChat = () => setIsChatOpen(true);
    window.addEventListener("open-support-chat", openChat);
    return () => window.removeEventListener("open-support-chat", openChat);
  }, []);

  if (!token || !user || role !== "student") {
    return null;
  }

  return (
    <div className="chat-fab-wrap">
      {isChatOpen && (
        <ChatBox variant="student" onClose={() => setIsChatOpen(false)} />
      )}
      <button
        type="button"
        className={`chat-fab ${isChatOpen ? "chat-fab--open" : ""}`}
        onClick={() => setIsChatOpen(!isChatOpen)}
        title={isChatOpen ? "Close support" : "Chat with support"}
        aria-label="Support chat"
      >
        {!isChatOpen && <span className="chat-fab__pulse" aria-hidden="true" />}
        {isChatOpen ? <X size={22} /> : <ChatDots size={26} />}
        {!isChatOpen && (
          <>
            <span className="chat-fab__label">Live Help</span>
            <span className="chat-fab__badge">24/7</span>
          </>
        )}
      </button>
    </div>
  );
};

export default ChatIcon;

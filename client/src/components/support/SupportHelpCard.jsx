import React from "react";
import { Headset, ArrowRight, ChatDotsFill } from "react-bootstrap-icons";

const SupportHelpCard = () => {
  const openChat = () => {
    window.dispatchEvent(new CustomEvent("open-support-chat"));
  };

  return (
    <div
      className="support-help-card"
      onClick={openChat}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && openChat()}
    >
      <div className="support-help-card__icon">
        <Headset size={28} />
      </div>
      <div className="support-help-card__content">
        <span className="support-help-card__tag">
          <ChatDotsFill size={14} /> Support
        </span>
        <h4>Need help?</h4>
        <p>Chat with our team about tests, quizzes, or your account.</p>
        <span className="support-help-card__cta">
          Open live chat <ArrowRight size={16} />
        </span>
      </div>
    </div>
  );
};

export default SupportHelpCard;

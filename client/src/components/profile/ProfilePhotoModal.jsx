import React, { useEffect } from "react";
import { X } from "react-bootstrap-icons";

const ProfilePhotoModal = ({ open, onClose, src, alt = "Profile photo", title }) => {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || !src) return null;

  return (
    <div
      className="profile-photo-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Profile photo preview"
      onClick={onClose}
    >
      <div
        className="profile-photo-modal__panel"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="profile-photo-modal__close"
          onClick={onClose}
          aria-label="Close"
        >
          <X />
        </button>

        {title && <p className="profile-photo-modal__title">{title}</p>}

        <div className="profile-photo-modal__frame">
          <img src={src} alt={alt} className="profile-photo-modal__img" />
        </div>
      </div>
    </div>
  );
};

export default ProfilePhotoModal;

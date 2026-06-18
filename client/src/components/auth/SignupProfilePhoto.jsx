import React, { useEffect, useRef, useState } from "react";
import { Camera, Person } from "react-bootstrap-icons";
import ProfilePhotoModal from "../profile/ProfilePhotoModal";

const SignupProfilePhoto = ({ onChange, error: externalError }) => {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handlePick = (e) => {
    e.stopPropagation();
    inputRef.current?.click();
  };

  const handleOpen = () => {
    if (preview) setShowFullPhoto(true);
    else inputRef.current?.click();
  };

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file");
      onChange(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5 MB");
      onChange(null);
      return;
    }

    setError("");
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    onChange(file);
  };

  const displayError = externalError || error;

  return (
    <div className="auth-page__photo">
      <span className="auth-page__field-label">Profile photo</span>
      <button
        type="button"
        className="auth-page__photo-btn"
        onClick={handleOpen}
        aria-label={preview ? "View profile photo" : "Choose profile photo"}
      >
        {preview ? (
          <img src={preview} alt="Profile preview" className="auth-page__photo-img" />
        ) : (
          <span className="auth-page__photo-placeholder">
            <Person />
          </span>
        )}
        <span
          className="auth-page__photo-overlay"
          onClick={handlePick}
          role="presentation"
          title="Change photo"
        >
          <Camera />
        </span>
      </button>
      <p className="auth-page__photo-hint">
        Optional — click photo to preview, camera icon to change
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="auth-page__photo-input"
        onChange={handleChange}
      />
      {displayError && (
        <p className="auth-page__photo-error">{displayError}</p>
      )}

      <ProfilePhotoModal
        open={showFullPhoto}
        onClose={() => setShowFullPhoto(false)}
        src={preview}
        alt="Profile preview"
        title="Profile preview"
      />
    </div>
  );
};

export default SignupProfilePhoto;

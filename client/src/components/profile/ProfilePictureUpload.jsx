import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Camera } from "react-bootstrap-icons";
import { uploadProfilePicture } from "../../redux/userSclice";
import { getProfileImageUrl } from "../../utils/getProfileImageUrl";
import defaultAvatar from "../images/img1.jpg";
import ProfilePhotoModal from "./ProfilePhotoModal";

const ProfilePictureUpload = ({
  className = "",
  imageClassName = "student-home__avatar",
  ringClassName = "student-home__avatar-ring",
  size = "hero",
}) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [showFullPhoto, setShowFullPhoto] = useState(false);

  const displayName = user?.username || "Student";
  const imageSrc = getProfileImageUrl(user, defaultAvatar);

  const handlePick = (e) => {
    e.stopPropagation();
    if (!uploading) inputRef.current?.click();
  };

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5 MB");
      return;
    }

    setError("");
    setUploading(true);
    try {
      await dispatch(uploadProfilePicture(file)).unwrap();
    } catch (err) {
      setError(typeof err === "string" ? err : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={`profile-upload profile-upload--${size} ${className}`}>
      <button
        type="button"
        className={ringClassName}
        onClick={() => setShowFullPhoto(true)}
        disabled={uploading}
        aria-label="View profile picture"
        title="Click to view full profile picture"
      >
        <img
          src={imageSrc}
          alt={displayName}
          className={imageClassName}
        />
        <span
          className="profile-upload__overlay"
          onClick={handlePick}
          role="presentation"
          title="Change profile picture"
        >
          {uploading ? (
            <span className="profile-upload__spinner" />
          ) : (
            <Camera />
          )}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="profile-upload__input"
        onChange={handleChange}
      />
      {error && <p className="profile-upload__error">{error}</p>}

      <ProfilePhotoModal
        open={showFullPhoto}
        onClose={() => setShowFullPhoto(false)}
        src={imageSrc}
        alt={displayName}
        title={displayName}
      />
    </div>
  );
};

export default ProfilePictureUpload;

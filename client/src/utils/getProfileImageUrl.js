const API_BASE = "http://localhost:8000";

export function getProfileImageUrl(user, fallback = null) {
  if (user?.profilePicture) {
    return user.profilePicture.startsWith("http")
      ? user.profilePicture
      : `${API_BASE}${user.profilePicture}`;
  }
  return fallback;
}

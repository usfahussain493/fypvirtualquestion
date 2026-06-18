import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Bell, BoxArrowRight, JournalBookmark } from "react-bootstrap-icons";
import NotificationsPage from "./notifcation/NotificationsPage";
import ProfilePhotoModal from "./profile/ProfilePhotoModal";
import { performLogout } from "../utils/logout";
import { getProfileImageUrl } from "../utils/getProfileImageUrl";
import { getUnreadNotifications } from "../redux/api";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/question", label: "Questions" },
  { to: "/testlobby", label: "Tests & Sections" },
  { to: "/analytics", label: "Analytics" },
];

const NavbarActions = ({
  user,
  userInitial,
  unreadCount,
  showNotifications,
  onNotify,
  onLogout,
}) => {
  const [showProfilePhoto, setShowProfilePhoto] = useState(false);
  const profileImageUrl = getProfileImageUrl(user);

  return (
  <div className="vqb-navbar__action-group">
    <button
      type="button"
      className={`vqb-navbar__bell${
        showNotifications ? " vqb-navbar__bell--active" : ""
      }`}
      onClick={onNotify}
      aria-label="Notifications"
      aria-expanded={showNotifications}
    >
      <Bell />
      <span
        className={`vqb-navbar__bell-badge${
          unreadCount === 0 ? " vqb-navbar__bell-badge--empty" : ""
        }`}
      >
        {unreadCount > 9 ? "9+" : unreadCount}
      </span>
    </button>

    {user?.username && (
      <div className="vqb-navbar__user">
        {profileImageUrl ? (
          <button
            type="button"
            className="vqb-navbar__avatar-btn"
            onClick={() => setShowProfilePhoto(true)}
            aria-label="View profile picture"
            title="View profile picture"
          >
            <img
              src={profileImageUrl}
              alt={user.username}
              className="vqb-navbar__avatar-img"
            />
          </button>
        ) : (
          <span className="vqb-navbar__avatar">{userInitial}</span>
        )}
        <span className="vqb-navbar__username">{user.username}</span>
      </div>
    )}

    <ProfilePhotoModal
      open={showProfilePhoto}
      onClose={() => setShowProfilePhoto(false)}
      src={profileImageUrl}
      alt={user?.username || "Profile"}
      title={user?.username}
    />

    <button type="button" className="vqb-navbar__logout" onClick={onLogout}>
      <BoxArrowRight />
      Logout
    </button>
  </div>
  );
};

const CustomNavbar = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showPopup, setShowPopup] = useState(false);
  const navigate = useNavigate();
  const popupRef = useRef(null);

  const userId = user?._id || localStorage.getItem("userDetail");

  const refreshUnreadCount = useCallback(async () => {
    if (!userId) {
      setUnreadCount(0);
      return;
    }
    try {
      const { data } = await getUnreadNotifications(userId);
      const list = Array.isArray(data) ? data : [];
      setUnreadCount(list.length);
    } catch {
      setUnreadCount(0);
    }
  }, [userId]);

  useEffect(() => {
    refreshUnreadCount();
    const interval = setInterval(refreshUnreadCount, 60000);
    return () => clearInterval(interval);
  }, [refreshUnreadCount]);

  useEffect(() => {
    if (!showPopup) return;

    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        const bell = e.target.closest(".vqb-navbar__bell");
        if (!bell) setShowPopup(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showPopup]);

  const handleLogout = () => {
    performLogout(dispatch, navigate);
  };

  const handleNotificationClick = () => {
    setShowPopup((prev) => !prev);
  };

  const userInitial = (user?.username || "U").charAt(0).toUpperCase();

  const actionProps = {
    user,
    userInitial,
    unreadCount,
    showNotifications: showPopup,
    onNotify: handleNotificationClick,
    onLogout: handleLogout,
  };

  return (
    <header className="vqb-navbar">
      <div className="vqb-navbar__top">
        <div className="vqb-navbar__top-inner">
          <span>Virtual Question Bank — study smarter</span>
          <span>Live support available 24/7</span>
        </div>
      </div>
      <nav className="navbar navbar-expand-lg vqb-navbar__bar">
        <div className="vqb-navbar__inner">
          <Link to="/" className="vqb-navbar__brand">
            <JournalBookmark className="vqb-navbar__brand-icon" />
            <span className="vqb-navbar__brand-text">
              Virtual Question <em>Bank</em>
            </span>
          </Link>

          <button
            className="navbar-toggler vqb-navbar__toggler d-lg-none ms-auto"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse vqb-navbar__menu" id="navbarNav">
            <ul className="navbar-nav vqb-navbar__links">
              {NAV_LINKS.map(({ to, label, end }) => (
                <li className="nav-item" key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `nav-link vqb-navbar__link${
                        isActive ? " vqb-navbar__link--active" : ""
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="vqb-navbar__slot vqb-navbar__slot--mobile">
              <NavbarActions {...actionProps} />
            </div>
          </div>

          <div className="vqb-navbar__slot vqb-navbar__slot--desktop">
            <NavbarActions {...actionProps} />
          </div>
        </div>
      </nav>

      {showPopup && (
        <div className="vqb-navbar__popup" ref={popupRef}>
          <NotificationsPage
            closePopup={() => setShowPopup(false)}
            onUnreadChange={setUnreadCount}
          />
        </div>
      )}
    </header>
  );
};

export default CustomNavbar;

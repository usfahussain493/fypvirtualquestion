import React, { useState } from "react";
import {
  ShieldLock,
  BoxArrowRight,
  JournalText,
  PlusCircle,
  PencilSquare,
  Trash,
  GraphUp,
  People,
  Bell,
  BellFill,
  ChatDots,
  PersonGear,
  ChevronDown,
  Speedometer2,
} from "react-bootstrap-icons";

const MENU_SECTIONS = [
  {
    key: "sub0",
    label: "Overview",
    icon: Speedometer2,
    items: [
      { label: "Dashboard", action: "Dashboard", icon: Speedometer2 },
    ],
  },
  {
    key: "sub1",
    label: "Authentication",
    icon: ShieldLock,
    items: [
      { label: "Login / Logout", action: "Login/Logout", icon: BoxArrowRight },
    ],
  },
  {
    key: "sub2",
    label: "Question Management",
    icon: JournalText,
    items: [
      { label: "Create Question", action: "Create Question", icon: PlusCircle },
      { label: "Update Question", action: "Update Question", icon: PencilSquare },
      { label: "Delete Question", action: "Delete Question", icon: Trash },
    ],
  },
  {
    key: "sub3",
    label: "Analytics & Reporting",
    icon: GraphUp,
    items: [
      { label: "User Engagement", action: "User Engagement", icon: People },
    ],
  },
  {
    key: "sub4",
    label: "Notifications",
    icon: Bell,
    items: [
      { label: "Add Notifications", action: "Add Notification", icon: BellFill },
    ],
  },
  {
    key: "sub6",
    label: "Support",
    icon: ChatDots,
    items: [
      { label: "Support Chat", action: "Support Chat", icon: ChatDots },
    ],
  },
  {
    key: "sub5",
    label: "User Management",
    icon: PersonGear,
    items: [
      { label: "Manage Users", action: "User Management", icon: PersonGear },
    ],
  },
];

const Sidebar = ({ onSelectMenu }) => {
  const [openSection, setOpenSection] = useState("sub0");
  const [activeItem, setActiveItem] = useState("Dashboard");

  const handleSectionClick = (sectionKey) => {
    setOpenSection((prev) => (prev === sectionKey ? null : sectionKey));
  };

  const handleItemClick = (action) => {
    setActiveItem(action);
    if (onSelectMenu) {
      onSelectMenu(action);
    }
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <Speedometer2 className="admin-sidebar-brand-icon" />
        <div>
          <span className="admin-sidebar-brand-title">Admin Panel</span>
          <span className="admin-sidebar-brand-sub">Virtual Question Bank</span>
        </div>
      </div>

      <nav className="admin-sidebar-nav">
        {MENU_SECTIONS.map((section) => {
          const SectionIcon = section.icon;
          const isOpen = openSection === section.key;

          return (
            <div key={section.key} className="admin-sidebar-section">
              <button
                type="button"
                className={`admin-sidebar-section-btn ${
                  isOpen ? "is-open" : ""
                }`}
                onClick={() => handleSectionClick(section.key)}
                aria-expanded={isOpen}
              >
                <span className="admin-sidebar-section-label">
                  <SectionIcon className="admin-sidebar-icon" />
                  {section.label}
                </span>
                <ChevronDown className="admin-sidebar-chevron" />
              </button>

              {isOpen && (
                <ul className="admin-sidebar-submenu">
                  {section.items.map((item) => {
                    const ItemIcon = item.icon;
                    const isActive = activeItem === item.action;

                    return (
                      <li key={item.action}>
                        <button
                          type="button"
                          className={`admin-sidebar-item ${
                            isActive ? "is-active" : ""
                          }`}
                          onClick={() => handleItemClick(item.action)}
                        >
                          <ItemIcon className="admin-sidebar-icon admin-sidebar-icon-sm" />
                          {item.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;

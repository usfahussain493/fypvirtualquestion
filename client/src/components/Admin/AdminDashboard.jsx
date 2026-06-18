import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Question from "./Question";
import DeleteQuestion from "./DeleteQuestion";
import AddNotificationPage from "./AddNotificationPage";
import Logout from "./Logout";
import UpdateQuestion from "./UpdateQuestion";
import UserManagment from "./UserManagment";
import AdminStatics from "./AdminStatics";
import ExecutiveDashboard from "./ExecutiveDashboard";
import AdminSupportChat from "./AdminSupportChat";

const AdminDashboard = () => {
  const [selectedMenu, setSelectedMenu] = useState("Dashboard");

  const handleSelectMenu = (key) => {
    setSelectedMenu(key);
  };

  const renderContent = () => {
    switch (selectedMenu) {
      case "Login/Logout":
        return <Logout />;
      case "User Management":
        return <UserManagment />;
      case "Create Question":
        return <Question />;
      case "Update Question":
        return <UpdateQuestion />;
      case "Delete Question":
        return <DeleteQuestion />;
      case "Organize Questions":
        return <h3>Organize Questions</h3>;
      case "Difficulty Levels":
        return <h3>Difficulty Levels</h3>;
      case "Question Statistics":
        return <h3>Question Statistics</h3>;
      case "User Engagement":
        return <AdminStatics />;
      case "Exam Reports":
        return <h3>Exam Reports</h3>;
      case "Add User":
        return <h3>Add User</h3>;
      case "Edit User":
        return <h3>Edit User</h3>;
      case "Delete User":
        return <h3>Delete User</h3>;
      case "User Activity":
        return <h3>User Activity</h3>;
      case "Add Notification":
        return <AddNotificationPage />;
      case "Support Chat":
        return <AdminSupportChat />;
      case "Dashboard":
      default:
        return <ExecutiveDashboard />;
    }
  };

  return (
    <div className="admin-dashboard min-vh-100">
      <Sidebar onSelectMenu={handleSelectMenu} />

      <div className="main-content">
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">Admin Panel</li>
            <li className="breadcrumb-item active" aria-current="page">
              {selectedMenu}
            </li>
          </ol>
        </nav>

        {selectedMenu === "Dashboard" ||
        selectedMenu === "Add Notification" ||
        selectedMenu === "Support Chat" ? (
          renderContent()
        ) : (
          <div className="card shadow-sm border-0">
            <div className="card-body">{renderContent()}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

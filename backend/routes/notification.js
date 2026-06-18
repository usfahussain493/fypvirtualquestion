import express from "express";
import {
  addNotification,
  getUnreadNotifications,
  markNotificationsAsRead,
} from "../controllers/notification.js";

const router = express.Router();

// Add a new notification
router.post("/add", addNotification);

// Get unread notifications for a user
router.get("/:userId/unread", getUnreadNotifications);

// Mark notifications as read
router.put("/:userId/markAsRead", markNotificationsAsRead);

export default router;

import notification from "../models/notification.js";


// Add a new notification (Global for all users)
export const addNotification = async (req, res) => {
  const { message } = req.body;

  try {
    const newNotification = new notification({ message });
    await newNotification.save();
    res.status(201).json({ message: "Notification added successfully!" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all unread notifications (Global for all users)
export const getUnreadNotifications = async (req, res) => {
  try {
    const unreadNotifications = await notification
      .find({ read: false }) // Only unread notifications
      .sort({ createdAt: -1 }); // Sort by newest first

    res.json(unreadNotifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark all notifications as read (Global for all users)
export const markNotificationsAsRead = async (req, res) => {
  try {
    const result = await notification.updateMany(
      { read: false }, // Mark only unread notifications
      { $set: { read: true } } // Set them as read
    );

    res.status(200).json({
      message: "Notifications marked as read.",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
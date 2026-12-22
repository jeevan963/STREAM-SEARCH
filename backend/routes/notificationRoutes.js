
import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../controllers/notificationController.js";

const router = express.Router();

router.use(protect);

// Get notifications and unread count
router.get("/", getMyNotifications);

// Mark all notifications as read
router.patch("/read-all", markAllNotificationsAsRead);

// Mark one notification as read
router.patch("/:notificationId/read", markNotificationAsRead);

export default router;

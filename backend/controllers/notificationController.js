
import { prisma } from "../lib/prisma.js";

// 1. GET MY NOTIFICATIONS
export const getMyNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: {
        recipientId: req.userId,
      },
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
    });

    const unreadCount = await prisma.notification.count({
      where: {
        recipientId: req.userId,
        isRead: false,
      },
    });

    return res.json({
      success: true,
      unreadCount,
      notifications,
    });
  } catch (error) {
    console.error("Get Notifications Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch notifications",
    });
  }
};

// 2. MARK ONE NOTIFICATION AS READ
export const markNotificationAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;

    const updated = await prisma.notification.updateMany({
      where: {
        id: notificationId,
        recipientId: req.userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    if (updated.count === 0) {
      const notification = await prisma.notification.findFirst({
        where: {
          id: notificationId,
          recipientId: req.userId,
        },
        select: { id: true },
      });

      if (!notification) {
        return res.status(404).json({
          success: false,
          message: "Notification not found",
        });
      }
    }

    return res.json({
      success: true,
      message: "Notification marked as read",
    });
  } catch (error) {
    console.error("Mark Notification Read Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update notification",
    });
  }
};

// 3. MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: {
        recipientId: req.userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return res.json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    console.error("Mark All Notifications Read Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to mark all notifications as read",
    });
  }
};

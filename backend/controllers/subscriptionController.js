
import { prisma } from "../lib/prisma.js";

// 1. ADD AN OTT SUBSCRIPTION
export const addSubscription = async (req, res) => {
  try {
    const { providerId } = req.body;

    if (!providerId || typeof providerId !== "string") {
      return res.status(400).json({
        success: false,
        message: "OTT provider ID is required",
      });
    }

    const provider = await prisma.oTTProvider.findUnique({
      where: { id: providerId },
      select: { id: true, name: true },
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "OTT provider not found",
      });
    }

    const subscription = await prisma.userOTTSubscription.upsert({
      where: {
        userId_providerId: {
          userId: req.userId,
          providerId,
        },
      },
      update: {},
      create: {
        userId: req.userId,
        providerId,
      },
      include: {
        provider: {
          select: {
            id: true,
            name: true,
            logoUrl: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "OTT subscription added successfully",
      subscription,
    });
  } catch (error) {
    console.error("Add Subscription Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to add OTT subscription",
    });
  }
};

// 2. VIEW MY SUBSCRIPTIONS
export const getMySubscriptions = async (req, res) => {
  try {
    const subscriptions = await prisma.userOTTSubscription.findMany({
      where: { userId: req.userId },
      include: {
        provider: {
          select: {
            id: true,
            name: true,
            logoUrl: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({ success: true, subscriptions });
  } catch (error) {
    console.error("Get My Subscriptions Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch subscriptions",
    });
  }
};

// 3. REMOVE MY SUBSCRIPTION
export const removeSubscription = async (req, res) => {
  try {
    const { providerId } = req.params;

    const deleted = await prisma.userOTTSubscription.deleteMany({
      where: {
        userId: req.userId,
        providerId,
      },
    });

    if (deleted.count === 0) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    return res.json({
      success: true,
      message: "OTT subscription removed successfully",
    });
  } catch (error) {
    console.error("Remove Subscription Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to remove subscription",
    });
  }
};

// 4. HIDE OR SHOW A SUBSCRIPTION
export const updateSubscriptionVisibility = async (req, res) => {
  try {
    const { providerId } = req.params;
    const { isVisible } = req.body;

    if (typeof isVisible !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isVisible must be true or false",
      });
    }

    const updated = await prisma.userOTTSubscription.updateMany({
      where: {
        userId: req.userId,
        providerId,
      },
      data: { isVisible },
    });

    if (updated.count === 0) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    return res.json({
      success: true,
      message: isVisible
        ? "Subscription is now visible to friends"
        : "Subscription is now hidden from friends",
    });
  } catch (error) {
    console.error("Update Subscription Visibility Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update subscription visibility",
    });
  }
};

// 5. VIEW A FRIEND'S VISIBLE SUBSCRIPTIONS
export const getFriendSubscriptions = async (req, res) => {
  try {
    const friendId = req.params.friendId;

    if (!friendId || friendId === req.userId) {
      return res.status(400).json({
        success: false,
        message: "Invalid friend ID",
      });
    }

    const firstId =
      req.userId < friendId ? req.userId : friendId;

    const secondId =
      req.userId < friendId ? friendId : req.userId;

    const friendship = await prisma.friendship.findUnique({
      where: {
        userAId_userBId: {
          userAId: firstId,
          userBId: secondId,
        },
      },
    });

    if (!friendship) {
      return res.status(403).json({
        success: false,
        message: "You can only view subscriptions of accepted friends",
      });
    }

    const subscriptions = await prisma.userOTTSubscription.findMany({
      where: {
        userId: friendId,
        isVisible: true,
      },
      include: {
        provider: {
          select: {
            id: true,
            name: true,
            logoUrl: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({
      success: true,
      subscriptions,
    });
  } catch (error) {
    console.error("Get Friend Subscriptions Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch friend's subscriptions",
    });
  }
};

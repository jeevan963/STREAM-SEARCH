import { prisma } from "../lib/prisma.js";

// 1. SEND A SHARING REQUEST
export const sendSharingRequest = async (req, res) => {
  try {
    const { recipientId, providerId } = req.body;

    if (!recipientId || !providerId) {
      return res.status(400).json({
        success: false,
        message: "Recipient ID and OTT provider ID are required",
      });
    }

    if (recipientId === req.userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot send a request to yourself",
      });
    }

    // Check whether both users are accepted friends
    const userAId =
      req.userId < recipientId ? req.userId : recipientId;

    const userBId =
      req.userId < recipientId ? recipientId : req.userId;

    const friendship = await prisma.friendship.findUnique({
      where: {
        userAId_userBId: { userAId, userBId },
      },
    });

    if (!friendship) {
      return res.status(403).json({
        success: false,
        message: "You can only request sharing from accepted friends",
      });
    }

    // Check whether the recipient has this OTT and made it visible
    const subscription = await prisma.userOTTSubscription.findUnique({
      where: {
        userId_providerId: {
          userId: recipientId,
          providerId,
        },
      },
      include: {
        provider: {
          select: { id: true, name: true },
        },
      },
    });

    if (!subscription || !subscription.isVisible) {
      return res.status(404).json({
        success: false,
        message: "This friend does not have a visible subscription for this OTT",
      });
    }

    // Prevent duplicate pending requests
    const existingRequest = await prisma.sharingRequest.findFirst({
      where: {
        requesterId: req.userId,
        recipientId,
        providerId,
        status: "PENDING",
      },
    });

    if (existingRequest) {
      return res.status(409).json({
        success: false,
        message: "You already have a pending request for this OTT",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const request = await tx.sharingRequest.create({
        data: {
          requesterId: req.userId,
          recipientId,
          providerId,
        },
        include: {
          provider: {
            select: { id: true, name: true, logoUrl: true },
          },
        },
      });

      await tx.notification.create({
        data: {
          recipientId,
          actorId: req.userId,
          type: "SHARING_REQUEST",
          message: `Someone requested to share your ${subscription.provider.name} subscription`,
          relatedId: request.id,
        },
      });

      return request;
    });

    return res.status(201).json({
      success: true,
      message: "Sharing request sent successfully",
      request: result,
    });
  } catch (error) {
    console.error("Send Sharing Request Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to send sharing request",
    });
  }
};

// 2. VIEW RECEIVED SHARING REQUESTS
export const getReceivedSharingRequests = async (req, res) => {
  try {
    const requests = await prisma.sharingRequest.findMany({
      where: {
        recipientId: req.userId,
      },
      include: {
        provider: {
          select: { id: true, name: true, logoUrl: true },
        },
        requester: {
          select: { id: true, name: true, username: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({ success: true, requests });
  } catch (error) {
    console.error("Get Received Sharing Requests Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch received sharing requests",
    });
  }
};

// 3. VIEW SENT SHARING REQUESTS
export const getSentSharingRequests = async (req, res) => {
  try {
    const requests = await prisma.sharingRequest.findMany({
      where: {
        requesterId: req.userId,
      },
      include: {
        provider: {
          select: { id: true, name: true, logoUrl: true },
        },
        recipient: {
          select: { id: true, name: true, username: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({ success: true, requests });
  } catch (error) {
    console.error("Get Sent Sharing Requests Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch sent sharing requests",
    });
  }
};

// 4. ACCEPT OR DECLINE A SHARING REQUEST
export const respondToSharingRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action } = req.body;

    if (!["accept", "decline"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be accept or decline",
      });
    }

    const request = await prisma.sharingRequest.findFirst({
      where: {
        id: requestId,
        recipientId: req.userId,
        status: "PENDING",
      },
      include: {
        provider: {
          select: { name: true },
        },
      },
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Pending sharing request not found",
      });
    }

    const newStatus =
      action === "accept" ? "ACCEPTED" : "DECLINED";

    await prisma.$transaction(async (tx) => {
      await tx.sharingRequest.update({
        where: { id: requestId },
        data: { status: newStatus },
      });

      await tx.notification.create({
        data: {
          recipientId: request.requesterId,
          actorId: req.userId,
          type:
            action === "accept"
              ? "SHARING_REQUEST_ACCEPTED"
              : "SHARING_REQUEST_DECLINED",
          message:
            action === "accept"
              ? `Your ${request.provider.name} sharing request was accepted`
              : `Your ${request.provider.name} sharing request was declined`,
          relatedId: request.id,
        },
      });
    });

    return res.json({
      success: true,
      message:
        action === "accept"
          ? "Sharing request accepted"
          : "Sharing request declined",
      status: newStatus,
    });
  } catch (error) {
    console.error("Respond to Sharing Request Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to respond to sharing request",
    });
  }
};

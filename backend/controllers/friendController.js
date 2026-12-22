
import { prisma } from "../lib/prisma.js";

// 1. SEARCH USERS BY USERNAME
export const searchUsers = async (req, res) => {
  try {
    const query = req.query.username?.trim().toLowerCase();

    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Enter at least 2 characters to search",
      });
    }

    const users = await prisma.user.findMany({
      where: {
        id: { not: req.userId },
        username: {
          contains: query,
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        name: true,
        username: true,
      },
      take: 20,
    });

    return res.json({ success: true, users });
  } catch (error) {
    console.error("Search Users Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to search users",
    });
  }
};

// 2. SEND FRIEND REQUEST
export const sendFriendRequest = async (req, res) => {
  try {
    const { receiverId } = req.body;
    const senderId = req.userId;

    if (!receiverId || typeof receiverId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Receiver ID is required",
      });
    }

    if (receiverId === senderId) {
      return res.status(400).json({
        success: false,
        message: "You cannot send a friend request to yourself",
      });
    }

    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
      select: { id: true },
    });

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const firstId = senderId < receiverId ? senderId : receiverId;
    const secondId = senderId < receiverId ? receiverId : senderId;

    const existingFriendship = await prisma.friendship.findUnique({
      where: {
        userAId_userBId: {
          userAId: firstId,
          userBId: secondId,
        },
      },
    });

    if (existingFriendship) {
      return res.status(409).json({
        success: false,
        message: "You are already friends",
      });
    }

    const existingRequest = await prisma.friendRequest.findFirst({
      where: {
        OR: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId },
        ],
        status: "PENDING",
      },
    });

    if (existingRequest) {
      return res.status(409).json({
        success: false,
        message: "A pending friend request already exists",
      });
    }

    const request = await prisma.$transaction(async (tx) => {
      const createdRequest = await tx.friendRequest.create({
        data: {
          senderId,
          receiverId,
        },
      });

      const sender = await tx.user.findUnique({
        where: { id: senderId },
        select: { name: true, username: true },
      });

      await tx.notification.create({
        data: {
          recipientId: receiverId,
          actorId: senderId,
          type: "FRIEND_REQUEST",
          message: `${sender.name} sent you a friend request`,
          relatedId: createdRequest.id,
        },
      });

      return createdRequest;
    });

    return res.status(201).json({
      success: true,
      message: "Friend request sent successfully",
      request,
    });
  } catch (error) {
    console.error("Send Friend Request Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to send friend request",
    });
  }
};

// 3. VIEW RECEIVED FRIEND REQUESTS
export const getReceivedRequests = async (req, res) => {
  try {
    const requests = await prisma.friendRequest.findMany({
      where: {
        receiverId: req.userId,
        status: "PENDING",
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({ success: true, requests });
  } catch (error) {
    console.error("Received Requests Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch friend requests",
    });
  }
};

// 4. ACCEPT OR DECLINE A FRIEND REQUEST
export const respondToFriendRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action } = req.body;

    if (!["accept", "decline"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be accept or decline",
      });
    }

    const request = await prisma.friendRequest.findFirst({
      where: {
        id: requestId,
        receiverId: req.userId,
        status: "PENDING",
      },
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Pending friend request not found",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedRequest = await tx.friendRequest.update({
        where: { id: requestId },
        data: {
          status: action === "accept" ? "ACCEPTED" : "DECLINED",
        },
      });

      if (action === "accept") {
        const firstId =
          request.senderId < request.receiverId
            ? request.senderId
            : request.receiverId;

        const secondId =
          request.senderId < request.receiverId
            ? request.receiverId
            : request.senderId;

        await tx.friendship.create({
          data: {
            userAId: firstId,
            userBId: secondId,
          },
        });
      }

      const recipient = await tx.user.findUnique({
        where: { id: req.userId },
        select: { name: true },
      });

      await tx.notification.create({
        data: {
          recipientId: request.senderId,
          actorId: req.userId,
          type:
            action === "accept"
              ? "FRIEND_REQUEST_ACCEPTED"
              : "FRIEND_REQUEST",
          message:
            action === "accept"
              ? `${recipient.name} accepted your friend request`
              : `${recipient.name} declined your friend request`,
          relatedId: requestId,
        },
      });

      return updatedRequest;
    });

    return res.json({
      success: true,
      message:
        action === "accept"
          ? "Friend request accepted"
          : "Friend request declined",
      request: result,
    });
  } catch (error) {
    console.error("Respond to Friend Request Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to respond to friend request",
    });
  }
};

// 5. VIEW FRIENDS LIST
export const getFriends = async (req, res) => {
  try {
    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [
          { userAId: req.userId },
          { userBId: req.userId },
        ],
      },
      include: {
        userA: {
          select: { id: true, name: true, username: true },
        },
        userB: {
          select: { id: true, name: true, username: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const friends = friendships.map((friendship) =>
      friendship.userAId === req.userId
        ? friendship.userB
        : friendship.userA
    );

    return res.json({ success: true, friends });
  } catch (error) {
    console.error("Get Friends Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch friends",
    });
  }
};

// 6. REMOVE A FRIEND
export const removeFriend = async (req, res) => {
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

    const deleted = await prisma.friendship.deleteMany({
      where: {
        userAId: firstId,
        userBId: secondId,
      },
    });

    if (deleted.count === 0) {
      return res.status(404).json({
        success: false,
        message: "Friendship not found",
      });
    }

    return res.json({
      success: true,
      message: "Friend removed successfully",
    });
  } catch (error) {
    console.error("Remove Friend Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to remove friend",
    });
  }
};

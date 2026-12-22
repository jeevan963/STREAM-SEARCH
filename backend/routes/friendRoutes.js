
import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  searchUsers,
  sendFriendRequest,
  getReceivedRequests,
  respondToFriendRequest,
  getFriends,
  removeFriend,
} from "../controllers/friendController.js";

const router = express.Router();

router.use(protect);

router.get("/search", searchUsers);
router.post("/request", sendFriendRequest);
router.get("/requests/received", getReceivedRequests);
router.patch("/requests/:requestId", respondToFriendRequest);
router.get("/", getFriends);
router.delete("/:friendId", removeFriend);

export default router;

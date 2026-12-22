
import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  addSubscription,
  getMySubscriptions,
  removeSubscription,
  updateSubscriptionVisibility,
  getFriendSubscriptions,
} from "../controllers/subscriptionController.js";

const router = express.Router();

router.use(protect);

router.get("/mine", getMySubscriptions);
router.post("/", addSubscription);
router.delete("/:providerId", removeSubscription);
router.patch("/:providerId/visibility", updateSubscriptionVisibility);
router.get("/friend/:friendId", getFriendSubscriptions);

export default router;

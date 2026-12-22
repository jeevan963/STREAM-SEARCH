import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  sendSharingRequest,
  getReceivedSharingRequests,
  getSentSharingRequests,
  respondToSharingRequest,
} from "../controllers/sharingController.js";

const router = express.Router();

router.use(protect);

// Send a sharing request
router.post("/request", sendSharingRequest);

// View received requests
router.get("/requests/received", getReceivedSharingRequests);

// View sent requests
router.get("/requests/sent", getSentSharingRequests);

// Accept or decline a request
router.patch("/requests/:requestId", respondToSharingRequest);

export default router;

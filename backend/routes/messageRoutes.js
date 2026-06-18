// routes/messageRoutes.js
import express from "express";
import {
  createMessage,
  getMessages,
} from "../controllers/messageController.js";

const router = express.Router();

// Route to submit a new message
router.post("/", createMessage);

// Route to fetch all messages
router.get("/", getMessages);

export default router;

import express from "express";
import {
  getSubmittedUserDetails,
  submitUser,
  updateDraft,
  createUser,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/upload.js";
import User from "../models/user.model.js";

const router = express.Router();

// GET /users - return all users with username and email
router.get("/users", async (req, res) => {
  try {
    const users = await User.find({}, "username email");
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// Debug route to clear all users (for testing)
router.delete("/users", async (req, res) => {
  try {
    const User = (await import("../models/user.model.js")).default;
    await User.deleteMany({});
    res.json({ message: "All users deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete users", details: error.message });
  }
});

// Test route to verify profile access
router.get("/test-profile/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ 
      message: "Profile access test successful",
      user: {
        id: user._id,
        status: user.status,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Test failed", details: error.message });
  }
});

router.post(
  "/register",
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "resume", maxCount: 1 },
    { name: "dobProof", maxCount: 1 },
  ]),
  createUser
);

router.put("/:id/draft", 
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "resume", maxCount: 1 },
    { name: "dobProof", maxCount: 1 },
  ]),
  updateDraft
);
router.post("/:id/submit", submitUser);
router.get("/:id", getSubmittedUserDetails);

export default router;

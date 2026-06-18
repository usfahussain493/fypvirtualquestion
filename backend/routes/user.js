import express from "express";
const router = express.Router();

import {
  signin,
  signup,
  getCurrentUser,
  changeUserRole,
  deleteUser,
  getAllUsers,
  uploadProfilePicture,
} from "../controllers/user.js";
import auth from "../middleware/auth.js";
import { profilePictureUpload } from "../middleware/upload.js";

router.post(
  "/signup",
  (req, res, next) => {
    profilePictureUpload(req, res, (err) => {
      if (err) {
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  signup
);
router.post("/signin", signin);
router.get("/me", getCurrentUser); // Protected route for getting current user info
router.patch(
  "/profile-picture",
  auth,
  (req, res, next) => {
    profilePictureUpload(req, res, (err) => {
      if (err) {
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  uploadProfilePicture
);
router.patch("/role", changeUserRole); // Route to change user role
router.delete("/:userId", deleteUser);
router.get("/", getAllUsers);

export default router;

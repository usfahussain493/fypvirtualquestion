import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import UserModel from ".././models/users.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const secret = "test";

export const signin = async (req, res) => {
  console.log("inside----", req.body);
  const { email, password } = req.body;

  try {
    const oldUser = await UserModel.findOne({ email });
    if (!oldUser) {
      return res
        .status(401)
        .json({ message: "User doesn't exist. Please sign up first." });
    }
    const isPasswordCorrected = await bcrypt.compare(
      password,
      oldUser.password
    );

    if (!isPasswordCorrected) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign({ email: oldUser.email, id: oldUser._id }, secret, {
      expiresIn: "1h",
    });

    res.status(200).json({ result: oldUser, token });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
    console.log(error);
  }
};

export const signup = async (req, res) => {
  const { email, password, username } = req.body;

  try {
    if (!email || !password || !username) {
      if (req.file) {
        const uploadedPath = path.join(
          __dirname,
          "../uploads/profiles",
          req.file.filename
        );
        if (fs.existsSync(uploadedPath)) fs.unlinkSync(uploadedPath);
      }
      return res
        .status(400)
        .json({ message: "Please provide all required fields" });
    }

    const oldUser = await UserModel.findOne({ email });

    if (oldUser) {
      if (req.file) {
        const uploadedPath = path.join(
          __dirname,
          "../uploads/profiles",
          req.file.filename
        );
        if (fs.existsSync(uploadedPath)) fs.unlinkSync(uploadedPath);
      }
      return res.status(400).json({ message: "User Already Exists" });
    }

    const hashPassword = await bcrypt.hash(password, 12);

    const userData = {
      email,
      password: hashPassword,
      username,
    };

    if (req.file) {
      userData.profilePicture = `/uploads/profiles/${req.file.filename}`;
    }

    const result = await UserModel.create(userData);

    const token = jwt.sign({ email: result.email, id: result._id }, secret, {
      expiresIn: "1h",
    });

    res.status(201).json({ result, token });
  } catch (error) {
    if (req.file) {
      const uploadedPath = path.join(
        __dirname,
        "../uploads/profiles",
        req.file.filename
      );
      if (fs.existsSync(uploadedPath)) fs.unlinkSync(uploadedPath);
    }

    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      if (field === "email") {
        return res.status(400).json({ message: "This email is already registered" });
      }
      if (field === "username") {
        return res.status(400).json({ message: "This username is already taken" });
      }
      return res.status(400).json({ message: "User already exists" });
    }

    res.status(500).json({ message: "Something went wrong" });
    console.log(error);
  }
};

export const getCurrentUser = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1]; // Get token from Authorization header

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    // Verify token
    const decodedData = jwt.verify(token, secret);

    if (!decodedData) {
      return res.status(401).json({ message: "Invalid token" });
    }

    const userId = decodedData?.id; // Extract user ID from token
    const user = await UserModel.findById(userId).select("-password"); // Fetch user, excluding password

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ result: user, id: userId });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Session expired. Please log in again." });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid session. Please log in again." });
    }
    res.status(500).json({ message: "Something went wrong" });
    console.log(error);
  }
};

export const changeUserRole = async (req, res) => {
  const { userId, newRole } = req.body;

  try {
    if (!userId || !newRole) {
      return res
        .status(400)
        .json({ message: "User ID and new role are required" });
    }

    // Validate newRole
    if (!["student", "admin"].includes(newRole)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const user = await UserModel.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update the user's role
    user.role = newRole;
    await user.save();

    res.status(200).json({ message: `Role updated to ${newRole}`, user });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
    console.log(error);
  }
};

export const deleteUser = async (req, res) => {
  const { userId } = req.params;

  try {
    const user = await UserModel.findByIdAndDelete(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
    console.log(error);
  }
};

// controllers/userController.js

export const uploadProfilePicture = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decodedData = jwt.verify(token, secret);
    const userId = decodedData?.id;

    if (!req.file) {
      return res.status(400).json({ message: "Please select an image to upload" });
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.profilePicture) {
      const oldPath = path.join(
        __dirname,
        "..",
        user.profilePicture.replace(/^\//, "")
      );
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    user.profilePicture = `/uploads/profiles/${req.file.filename}`;
    await user.save();

    const updatedUser = await UserModel.findById(userId).select("-password");
    res.status(200).json({ result: updatedUser, message: "Profile picture updated" });
  } catch (error) {
    if (req.file) {
      const uploadedPath = path.join(__dirname, "../uploads/profiles", req.file.filename);
      if (fs.existsSync(uploadedPath)) {
        fs.unlinkSync(uploadedPath);
      }
    }
    res.status(500).json({ message: error.message || "Failed to upload image" });
  }
};

export const getAllUsers = async (req, res) => {
  const { page = 1, limit = 10 } = req.query; // Default to page 1 and limit 10

  try {
    const users = await UserModel.find()
      .skip((page - 1) * limit) // Skip users based on page
      .limit(Number(limit)) // Limit the number of users
      .select("-password");

    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

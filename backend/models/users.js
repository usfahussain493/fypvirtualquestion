import mongoose from "mongoose";

const userSchema = mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["student", "admin"], default: "student" },
    email: { type: String, required: true, unique: true },
    profilePicture: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("user", userSchema);

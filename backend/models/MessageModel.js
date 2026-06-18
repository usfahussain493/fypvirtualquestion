import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
  {
    content: { type: String, required: true },
    role: { type: String, required: true }, // Either "student" or "admin"
    name: { type: String, required: true }, // Name of the sender
  },
  { timestamps: true }
);

const MessageModel = mongoose.model("Message", MessageSchema);

export default MessageModel;

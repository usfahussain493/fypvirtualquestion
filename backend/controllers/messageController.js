import MessageModel from "../models/MessageModel.js";

// Route to submit a new message
export const createMessage = async (req, res) => {
  try {
    const { content, role, name } = req.body;

    if (!content || !role || !name) {
      return res
        .status(400)
        .json({ error: "Content, role, and name are required" });
    }

    const newMessage = new MessageModel({ content, role, name });
    await newMessage.save();
    res.status(201).json(newMessage);
  } catch (error) {
    console.error("Error creating message:", error);
    res.status(500).json({ error: "Failed to send message" });
  }
};

// Route to fetch all messages
export const getMessages = async (req, res) => {
  try {
    const messages = await MessageModel.find().sort({ createdAt: 1 });
    res.status(200).json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
};

import mongoose from "mongoose";

const TestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    questions: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
    ],
    timeLimit: { type: Number, required: true },
    status: {
      type: String,
      enum: ["in-progress", "completed"],
      default: "in-progress",
    },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    currentQuestionIndex: { type: Number, default: 0 },
  },
  { timestamps: true }
);
export default mongoose.model("Test", TestSchema);

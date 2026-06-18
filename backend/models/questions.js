import mongoose from "mongoose";

const Schema = mongoose.Schema;

const Question = new Schema(
  {
    questionText: { type: String, required: true },
    questionType: {
      type: String,
      enum: ["MCQ", "Descriptive"],
      required: true,
    },
    options: [{ type: String }], // Only for MCQs
    correctAnswer: { type: String, required: true },
    difficultyLevel: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "CategoryModel" }, // Add this line
  },
  { timestamps: true }
);

export default mongoose.model("Question", Question);

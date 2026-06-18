import mongoose from "mongoose";

const Schema = mongoose.Schema;

const attemptSchema = new Schema(
  {
    test: { type: mongoose.Schema.Types.ObjectId, ref: "Test", required: true },
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    response: { type: String, required: true },
    isCorrect: { type: Boolean, required: true },
    correctResponse: { type: String, required: true },
    timeTaken: { type: Number, required: true }, // Add timeTaken field
  },
  { timestamps: true }
);


export default mongoose.model("Attempt", attemptSchema);

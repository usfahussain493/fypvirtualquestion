const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const performanceSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    questionId: {
      type: Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },
    score: { type: Number, required: true },
    timeTaken: { type: Number, required: true },
    accuracy: { type: Number, required: true },
  },
  { timestamps: true }
);

const Performance = mongoose.model("Performance", performanceSchema);
module.exports = Performance;

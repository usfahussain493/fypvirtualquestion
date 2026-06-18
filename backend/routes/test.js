import express from "express";
import {
  startTest,
  submitTest,
  getTestResults,
  getAllTestResults,
  getDashboardStats,
  takeQuiz,
} from "../controllers/testController.js";

const router = express.Router();

router.get("/dashboard/stats", getDashboardStats);

// Route to start a new test with 20 random questions
router.post("/start", startTest);

// Route to submit the test with all answers
router.post("/submit", submitTest);

// Route to fetch test results
router.get("/:testId/results", getTestResults);
router.get("/:userId/alltests", getAllTestResults);


router.post("/takequiz", takeQuiz);
export default router;

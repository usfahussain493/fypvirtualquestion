import Test from "../models/test.js";
import Question from "../models/questions.js";
import Attempt from "../models/attempt.js";
import UserModel from "../models/users.js";
import { isAnswerCorrect } from "../utils/answerMatch.js";

const shuffleQuestions = (items) => {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

const pickTestQuestions = async (total = 20) => {
  const descriptiveCount = 4;
  const descriptive = await Question.aggregate([
    { $match: { questionType: "Descriptive" } },
    { $sample: { size: descriptiveCount } },
  ]);

  const mcqNeeded = Math.max(0, total - descriptive.length);
  const mcqs = await Question.aggregate([
    { $match: { questionType: "MCQ" } },
    { $sample: { size: mcqNeeded } },
  ]);

  return shuffleQuestions([...mcqs, ...descriptive]);
};

// Start a new test with 20 random questions
export const startTest = async (req, res) => {
  const { userId, timeLimit } = req.body;

  try {
    const existingTest = await Test.findOne({
      user: userId,
      status: "in-progress",
    }).sort({ startTime: -1 });

    if (existingTest) {
      const questions = await Question.find({
        _id: { $in: existingTest.questions },
      });
      return res.status(200).json({
        testId: existingTest._id,
        questions,
        timeLimit: existingTest.timeLimit,
      });
    }

    const questions = await pickTestQuestions(20);

    if (!questions.length) {
      return res
        .status(404)
        .json({ message: "No questions available to start a test." });
    }

    const test = new Test({
      user: userId,
      questions: questions.map((question) => question._id),
      timeLimit,
      startTime: new Date(),
    });

    await test.save();

    res.status(201).json({ testId: test._id, questions, timeLimit });
  } catch (error) {
    console.error("Error in startTest:", error.message);
    res
      .status(500)
      .json({ message: "An error occurred while starting the test." });
  }
};

// Get the current question in the test
export const getCurrentQuestion = async (req, res) => {
  const { testId } = req.params;
  const { currentIndex } = req.query;

  try {
    const test = await Test.findById(testId).populate("questions");

    if (!test || test.status === "completed") {
      return res
        .status(400)
        .json({ message: "Test not found or already completed." });
    }

    const question = test.questions[currentIndex];
    if (!question) {
      return res.status(404).json({ message: "Question not found." });
    }

    res.status(200).json({ question, currentIndex });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Submit a test and return results
export const submitTest = async (req, res) => {
  const { testId, responses, timeTakenPerQuestion } = req.body; // Include time tracking data

  try {
    const test = await Test.findById(testId).populate("questions");

    

    if (!test || test.status === "completed") {
      return res
        .status(400)
        .json({ message: "Test not found or already submitted." });
    }

    // Create attempts and calculate correct answers
    const attempts = await Promise.all(
      test.questions.map((question) => {
        const response = responses[question._id];
        const isCorrect = isAnswerCorrect(question, response);
        const correctResponse = question.correctAnswer;
        const timeTaken = timeTakenPerQuestion[question._id] || 0; // Handle missing time

        return Attempt.create({
          test: testId,
          question: question._id,
          user: test.user,
          response,
          isCorrect,
          correctResponse,
          timeTaken, // Add the timeTaken field
        });
      })
    );

    // Mark the test as completed
    test.status = "completed";
    test.endTime = new Date();
    await test.save();

    // Calculate the number of correct and incorrect answers
    const correctAnswers = attempts.filter(
      (attempt) => attempt.isCorrect
    ).length;
    const incorrectAnswers = attempts.length - correctAnswers;

    // Return the result in the response
    res.status(200).json({
      message: "Test submitted successfully",
      totalQuestions: attempts.length,
      correctAnswers,
      incorrectAnswers,
      attempts,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get test results
export const getTestResults = async (req, res) => {
  const { testId } = req.params;

  try {
    const attempts = await Attempt.find({ test: testId }).populate("question");

    if (!attempts.length) {
      return res
        .status(404)
        .json({ message: "No attempts found for this test." });
    }

    const correctAnswers = attempts.filter(
      (attempt) => attempt.isCorrect
    ).length;

    res.status(200).json({
      totalQuestions: attempts.length,
      correctAnswers,
      incorrectAnswers: attempts.length - correctAnswers,
      attempts,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDateRange = (range) => {
  const now = new Date();
  const start = new Date(now);
  const prevStart = new Date(now);
  const prevEnd = new Date(now);

  if (range === "week") {
    start.setDate(now.getDate() - 7);
    prevEnd.setTime(start.getTime());
    prevStart.setDate(prevStart.getDate() - 14);
  } else if (range === "year") {
    start.setFullYear(now.getFullYear() - 1);
    prevEnd.setTime(start.getTime());
    prevStart.setFullYear(prevStart.getFullYear() - 2);
  } else {
    start.setDate(now.getDate() - 30);
    prevEnd.setTime(start.getTime());
    prevStart.setDate(prevStart.getDate() - 60);
  }

  return { start, prevStart, prevEnd };
};

const percentChange = (current, previous) => {
  if (!previous) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
};

export const getDashboardStats = async (req, res) => {
  const range = req.query.range || "month";

  try {
    const { start, prevStart, prevEnd } = getDateRange(range);

    const [
      testsCurrent,
      testsPrevious,
      studentsCurrent,
      studentsPrevious,
      questionTypes,
      subjects,
      monthlyTests,
    ] = await Promise.all([
      Test.find({ status: "completed", endTime: { $gte: start } }),
      Test.find({
        status: "completed",
        endTime: { $gte: prevStart, $lt: prevEnd },
      }),
      UserModel.countDocuments({
        role: "student",
        createdAt: { $gte: start },
      }),
      UserModel.countDocuments({
        role: "student",
        createdAt: { $gte: prevStart, $lt: prevEnd },
      }),
      Question.aggregate([
        { $group: { _id: "$questionType", count: { $sum: 1 } } },
      ]),
      Attempt.aggregate([
        {
          $lookup: {
            from: "questions",
            localField: "question",
            foreignField: "_id",
            as: "questionDoc",
          },
        },
        { $unwind: "$questionDoc" },
        {
          $group: {
            _id: "$questionDoc.subject",
            attempts: { $sum: 1 },
            correct: { $sum: { $cond: ["$isCorrect", 1, 0] } },
          },
        },
        { $sort: { attempts: -1 } },
        { $limit: 6 },
      ]),
      Test.aggregate([
        { $match: { status: "completed", endTime: { $ne: null } } },
        {
          $lookup: {
            from: "attempts",
            localField: "_id",
            foreignField: "test",
            as: "attempts",
          },
        },
        {
          $project: {
            endTime: 1,
            correct: {
              $size: {
                $filter: {
                  input: "$attempts",
                  as: "a",
                  cond: { $eq: ["$$a.isCorrect", true] },
                },
              },
            },
            incorrect: {
              $size: {
                $filter: {
                  input: "$attempts",
                  as: "a",
                  cond: { $eq: ["$$a.isCorrect", false] },
                },
              },
            },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$endTime" },
              month: { $month: "$endTime" },
            },
            passed: { $sum: "$correct" },
            failed: { $sum: "$incorrect" },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
        { $limit: 12 },
      ]),
    ]);

    const testIdsCurrent = testsCurrent.map((t) => t._id);
    const testIdsPrevious = testsPrevious.map((t) => t._id);

    const [attemptsCurrent, attemptsPrevious] = await Promise.all([
      testIdsCurrent.length
        ? Attempt.find({ test: { $in: testIdsCurrent } })
        : [],
      testIdsPrevious.length
        ? Attempt.find({ test: { $in: testIdsPrevious } })
        : [],
    ]);

    const passRateCurrent = attemptsCurrent.length
      ? (attemptsCurrent.filter((a) => a.isCorrect).length /
          attemptsCurrent.length) *
        100
      : 0;
    const passRatePrevious = attemptsPrevious.length
      ? (attemptsPrevious.filter((a) => a.isCorrect).length /
          attemptsPrevious.length) *
        100
      : 0;

    const periodLabels = [
      "Jan-Feb",
      "Mar-Apr",
      "May-Jun",
      "Jul-Aug",
      "Sep-Oct",
      "Nov-Dec",
    ];
    const periodBuckets = periodLabels.map((label) => ({
      label,
      passed: 0,
      failed: 0,
      incomplete: 0,
    }));

    monthlyTests.forEach((row) => {
      const bucketIndex = Math.floor((row._id.month - 1) / 2);
      if (bucketIndex >= 0 && bucketIndex < periodBuckets.length) {
        periodBuckets[bucketIndex].passed += row.passed;
        periodBuckets[bucketIndex].failed += row.failed;
      }
    });

    const subjectsList = await Question.distinct("subject");
    const difficultyLevels = await Question.distinct("difficultyLevel");

    res.status(200).json({
      kpis: {
        testsCompleted: testsCurrent.length,
        testsCompletedChange: percentChange(
          testsCurrent.length,
          testsPrevious.length
        ),
        passRate: Math.round(passRateCurrent * 100) / 100,
        passRateChange: percentChange(passRateCurrent, passRatePrevious),
        activeStudents: studentsCurrent,
        activeStudentsChange: percentChange(
          studentsCurrent,
          studentsPrevious
        ),
      },
      questionTypes: questionTypes.map((item) => ({
        label: item._id || "Other",
        value: item.count,
      })),
      subjectStats: subjects.map((item) => ({
        subject: item._id || "General",
        testsCount: item.attempts,
        avgScore:
          item.attempts > 0
            ? Math.round((item.correct / item.attempts) * 1000) / 10
            : 0,
        attempts: item.attempts,
      })),
      monthlyTrend: periodBuckets,
      filters: {
        subjects: subjectsList.filter(Boolean),
        difficulties: difficultyLevels.filter(Boolean),
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error.message);
    res.status(500).json({
      message: "An error occurred while fetching dashboard stats.",
      error: error.message,
    });
  }
};

export const getAllTestResults = async (req, res) => {
  const { userId } = req.params;

  console.log("User ID received:", userId);

  try {
    const tests = await Test.find({
      user: userId,
      status: "completed",
    }).sort({ endTime: -1 });

    if (!tests.length) {
      return res.status(404).json({ message: "No completed tests found for this user." });
    }

    const results = await Promise.all(
      tests.map(async (test) => {
        const attempts = await Attempt.find({ test: test._id });

        const correctAnswers = attempts.filter(
          (attempt) => attempt.isCorrect
        ).length;
        const incorrectAnswers = attempts.length - correctAnswers;

        return {
          testId: test._id,
          totalQuestions: attempts.length,
          correctAnswers,
          incorrectAnswers,
          startTime: test.startTime,
          endTime: test.endTime,
        };
      })
    );

    const completedOnly = results.filter((r) => r.totalQuestions > 0);

    if (!completedOnly.length) {
      return res.status(404).json({ message: "No completed tests found for this user." });
    }

    res.status(200).json(completedOnly);
  } catch (error) {
    console.error("Error fetching test results:", error.message);
    res.status(500).json({
      message: "An error occurred while fetching test results.",
      error: error.message,
    });
  }
};



export const takeQuiz = async (req, res) => {
  const { testId, currentIndex, response } = req.body;

  try {
    // Fetch the test and populate questions
    const test = await Test.findById(testId).populate("questions");

    if (!test || test.status === "completed") {
      return res
        .status(400)
        .json({ message: "Test not found or already completed." });
    }

    // Get the current question based on currentIndex
    const question = test.questions[currentIndex];
    if (!question) {
      return res.status(404).json({ message: "Question not found." });
    }

    const isCorrect = isAnswerCorrect(question, response);

    // Record the attempt
    await Attempt.create({
      test: testId,
      question: question._id,
      user: test.user,
      response,
      isCorrect,
      correctResponse: question.correctAnswer,
    });

    const nextIndex = currentIndex + 1;

    // If this was the last question, mark the test as completed
    if (nextIndex >= test.questions.length) {
      test.status = "completed";
      test.endTime = new Date();
      await test.save();
    }

    // Send feedback on the response
    res.status(200).json({
      message: isCorrect
        ? "Correct answer!"
        : `Incorrect answer. The correct answer is ${question.correctAnswer}`,
      isCorrect,
      currentIndex: nextIndex,
      question,
      testCompleted: nextIndex >= test.questions.length,
    });
  } catch (error) {
    console.error("Error in takeQuiz:", error);
    res
      .status(500)
      .json({ message: "An error occurred while processing your quiz." });
  }
};

import Question from "../models/questions.js";

export const getQuestions = async (req, res) => {
  try {
    const questions = await Question.find().populate("category");
    res.status(200).json(questions);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

export const getQuestion = async (req, res) => {
  const { id } = req.params;
  try {
    const question = await Question.findById(id).populate("category");
    res.status(200).json(question);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

export const createQuestion = async (req, res) => {
  try {
    const {
      questionText,
      questionType,
      correctAnswer,
      difficultyLevel,
      subject,
      topic,
      category,
      options,
    } = req.body;

    const questionData = {
      questionText,
      questionType,
      correctAnswer,
      difficultyLevel,
      subject,
      topic,
    };

    if (category) {
      questionData.category = category;
    }

    if (questionType === "MCQ" && Array.isArray(options)) {
      questionData.options = options
        .map((opt) => (typeof opt === "string" ? opt.trim() : opt))
        .filter(Boolean);

      const normalizedCorrect = (correctAnswer || "").trim().toLowerCase();
      const matchesOption = questionData.options.some(
        (opt) => opt.trim().toLowerCase() === normalizedCorrect
      );

      if (!matchesOption) {
        return res.status(400).json({
          message:
            "Correct answer must exactly match one of the four MCQ options.",
        });
      }

      questionData.correctAnswer = questionData.options.find(
        (opt) => opt.trim().toLowerCase() === normalizedCorrect
      );
    }

    const newQuestion = new Question(questionData);
    await newQuestion.save();
    res.status(201).json(newQuestion);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

export const updateQuestion = async (req, res) => {
  const { id } = req.params;
  const question = { ...req.body };

  try {
    if (question.questionType === "MCQ" && Array.isArray(question.options)) {
      question.options = question.options
        .map((opt) => (typeof opt === "string" ? opt.trim() : opt))
        .filter(Boolean);

      const normalizedCorrect = (question.correctAnswer || "")
        .trim()
        .toLowerCase();
      const match = question.options.find(
        (opt) => opt.trim().toLowerCase() === normalizedCorrect
      );

      if (!match) {
        return res.status(400).json({
          message:
            "Correct answer must exactly match one of the MCQ options.",
        });
      }

      question.correctAnswer = match;
    }

    const updatedQuestion = await Question.findByIdAndUpdate(id, question, {
      new: true,
    });
    res.status(200).json(updatedQuestion);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

export const deleteQuestion = async (req, res) => {
  const { id } = req.params;
  try {
    // Use findByIdAndDelete to remove the question by its ID
    const result = await Question.findByIdAndDelete(id);

    if (!result) {
      return res.status(404).json({ message: "Question not found." });
    }

    res.status(200).json({ message: "Question deleted successfully." });
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

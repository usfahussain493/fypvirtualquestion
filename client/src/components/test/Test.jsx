import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  JournalCheck,
  PatchQuestion,
  Send,
  ArrowCounterclockwise,
} from "react-bootstrap-icons";
import {
  setAnswer,
  setCurrentQuestionIndex,
  resetTest,
  submitTest,
} from "../../redux/testSclice";

const OPTION_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const Test = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    testId,
    fullTest,
    questions,
    currentQuestionIndex,
    answers,
    loading,
    error,
  } = useSelector((state) => state.test);

  const [currentAnswer, setCurrentAnswer] = useState("");
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [testTimeLeft, setTestTimeLeft] = useState(20 * 60);
  const [questionTimeStart, setQuestionTimeStart] = useState(Date.now());
  const [timeTakenPerQuestion, setTimeTakenPerQuestion] = useState({});

  useEffect(() => {
    if (!fullTest?.testId && !loading) {
      navigate("/testlobby", { replace: true });
    }
  }, [fullTest?.testId, loading, navigate]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTestTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitTest();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setQuestionTimeStart(Date.now());
  }, [currentQuestionIndex]);

  useEffect(() => {
    if (questions.length > 0) {
      const activeQuestion = questions[currentQuestionIndex];
      setCurrentAnswer(answers[activeQuestion._id] || "");
    }
  }, [currentQuestionIndex, answers, questions]);

  const handleNextQuestion = () => {
    if (currentAnswer.trim()) {
      dispatch(
        setAnswer({
          questionId: questions[currentQuestionIndex]._id,
          answer: currentAnswer,
        })
      );
      const timeTaken = (Date.now() - questionTimeStart) / 1000;
      setTimeTakenPerQuestion((prev) => ({
        ...prev,
        [questions[currentQuestionIndex]._id]: timeTaken,
      }));
    }
    if (currentQuestionIndex < questions.length - 1) {
      dispatch(setCurrentQuestionIndex(currentQuestionIndex + 1));
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      dispatch(setCurrentQuestionIndex(currentQuestionIndex - 1));
    }
  };

  const handleResetTest = () => {
    dispatch(resetTest());
    setCurrentAnswer("");
    navigate("/testlobby", { replace: true });
  };

  const handleOptionSelect = (option) => {
    setCurrentAnswer(option);
    dispatch(
      setAnswer({
        questionId: questions[currentQuestionIndex]._id,
        answer: option,
      })
    );
  };

  const handleSubmitTest = async () => {
    if (testSubmitted) return;
    setTestSubmitted(true);

    dispatch(
      submitTest({
        testId: fullTest.testId,
        responses: answers,
        timeTakenPerQuestion,
      })
    );
    navigate("/result");
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const progress = questions.length
    ? Math.round(((currentQuestionIndex + 1) / questions.length) * 100)
    : 0;

  const answeredCount = Object.keys(answers).filter((id) =>
    answers[id]?.trim()
  ).length;

  const timerTone =
    testTimeLeft <= 60 ? "critical" : testTimeLeft <= 300 ? "warning" : "normal";

  if (loading) {
    return (
      <main className="student-home test-page">
        <div className="student-home__body">
          <div className="analytics-page__state">
            <div className="questions-page__loader" />
            <p>Loading test…</p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="student-home test-page">
        <div className="student-home__body">
          <div className="analytics-page__state">
            <p>Error loading test: {error}</p>
          </div>
        </div>
      </main>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <main className="student-home test-page">
        <div className="student-home__body">
          <div className="analytics-page__state">
            <PatchQuestion />
            <p>No questions available</p>
          </div>
        </div>
      </main>
    );
  }

  const activeQuestion = questions[currentQuestionIndex];

  return (
    <main className="student-home test-page">
      <section className="student-home__hero">
        <div className="student-home__glow student-home__glow--1" />
        <div className="student-home__glow student-home__glow--2" />

        <div className="questions-page__hero-inner">
          <div className="questions-page__hero-icon">
            <JournalCheck />
          </div>

          <div className="questions-page__hero-text">
            <p className="student-home__eyebrow">Timed exam session</p>
            <h1 className="student-home__title">
              Test <span>in progress</span>
            </h1>
            <p className="student-home__subtitle">
              Answer all questions before time runs out. Use the question
              navigator to jump between items.
            </p>
          </div>

          <div className="student-home__stats">
            <div
              className={`student-home__stat test-page__timer test-page__timer--${timerTone}`}
            >
              <Clock />
              <div className="student-home__stat-text">
                <strong>{formatTime(testTimeLeft)}</strong>
                <span>Time left</span>
              </div>
            </div>
            <div className="student-home__stat">
              <PatchQuestion />
              <div className="student-home__stat-text">
                <strong>
                  {currentQuestionIndex + 1}/{questions.length}
                </strong>
                <span>Question</span>
              </div>
            </div>
            <div className="student-home__stat student-home__stat--accent">
              <JournalCheck />
              <div className="student-home__stat-text">
                <strong>{answeredCount}</strong>
                <span>Answered</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="student-home__body">
        <section className="test-page__card">
          <header className="test-page__card-head">
            <span className="test-page__badge">
              Question {currentQuestionIndex + 1}
              {activeQuestion.questionType === "Descriptive" && (
                <span className="test-page__type-badge"> · Type answer</span>
              )}
            </span>
            <div className="test-page__progress">
              <div
                className="test-page__progress-bar"
                style={{ width: `${progress}%` }}
              />
            </div>
          </header>

          <h2 className="test-page__question">{activeQuestion.questionText}</h2>

          <div className="test-page__options">
            {activeQuestion.questionType === "Descriptive" ? (
              <textarea
                className="test-page__textarea"
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Type your answer here…"
                rows={5}
              />
            ) : (
              activeQuestion.options?.map((option, index) => (
                <button
                  key={`${option}-${index}`}
                  type="button"
                  className={`test-page__option${
                    answers[activeQuestion._id] === option
                      ? " test-page__option--selected"
                      : ""
                  }`}
                  onClick={() => handleOptionSelect(option)}
                >
                  <span className="test-page__option-letter">
                    {OPTION_LETTERS[index] || index + 1}
                  </span>
                  <span className="test-page__option-text">{option}</span>
                </button>
              ))
            )}
          </div>
        </section>

        <section className="test-page__panel">
          <div className="test-page__nav-row">
            <button
              type="button"
              className="test-page__nav-btn test-page__nav-btn--ghost"
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
            >
              <ArrowLeft />
              Previous
            </button>
            <button
              type="button"
              className="test-page__nav-btn test-page__nav-btn--primary"
              onClick={handleNextQuestion}
              disabled={currentQuestionIndex >= questions.length - 1}
            >
              Next
              <ArrowRight />
            </button>
          </div>

          <div className="test-page__pager">
            {questions.map((q, index) => {
              const isActive = currentQuestionIndex === index;
              const isAnswered = Boolean(answers[q._id]?.trim());
              return (
                <button
                  key={q._id}
                  type="button"
                  className={`test-page__pager-btn${
                    isActive ? " test-page__pager-btn--active" : ""
                  }${isAnswered ? " test-page__pager-btn--answered" : ""}`}
                  onClick={() => dispatch(setCurrentQuestionIndex(index))}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </section>

        <div className="test-page__actions">
          <button
            type="button"
            className="test-page__action test-page__action--submit"
            onClick={handleSubmitTest}
            disabled={testSubmitted}
          >
            <Send />
            {testSubmitted ? "Submitting…" : "Submit test"}
          </button>
          <button
            type="button"
            className="test-page__action test-page__action--reset"
            onClick={handleResetTest}
          >
            <ArrowCounterclockwise />
            Reset test
          </button>
        </div>
      </div>
    </main>
  );
};

export default Test;

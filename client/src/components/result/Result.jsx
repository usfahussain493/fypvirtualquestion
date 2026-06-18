import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  JournalCheck,
  PatchQuestion,
  Trophy,
  XCircle,
} from "react-bootstrap-icons";
import { resetTest } from "../../redux/testSclice";

export const Result = () => {
  const testResults = useSelector((state) => state.test.testResult);
  const { loading } = useSelector((state) => state.test);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(resetTest());
  }, [dispatch]);

  const hasResults =
    testResults &&
    !Array.isArray(testResults) &&
    testResults.attempts?.length > 0;

  const totalQuestions = testResults?.totalQuestions ?? 0;
  const correctAnswers = testResults?.correctAnswers ?? 0;
  const incorrectAnswers = testResults?.incorrectAnswers ?? 0;
  const scorePercent = totalQuestions
    ? Math.round((correctAnswers / totalQuestions) * 100)
    : 0;

  const totalTime = hasResults
    ? testResults.attempts.reduce(
        (sum, attempt) => sum + (attempt.timeTaken || 0),
        0
      )
    : 0;

  const scoreTone =
    scorePercent >= 70 ? "pass" : scorePercent >= 40 ? "mid" : "fail";

  return (
    <main className="student-home result-page">
      <section className="student-home__hero">
        <div className="student-home__glow student-home__glow--1" />
        <div className="student-home__glow student-home__glow--2" />

        <div className="questions-page__hero-inner">
          <div className="questions-page__hero-icon">
            <Trophy />
          </div>

          <div className="questions-page__hero-text">
            <p className="student-home__eyebrow">Session complete</p>
            <h1 className="student-home__title">
              Test <span>Results</span>
            </h1>
            <p className="student-home__subtitle">
              Review your answers, time per question, and overall score from
              this practice session.
            </p>
          </div>

          {hasResults && (
            <div className="student-home__stats">
              <div className="student-home__stat">
                <PatchQuestion />
                <div className="student-home__stat-text">
                  <strong>{totalQuestions}</strong>
                  <span>Questions</span>
                </div>
              </div>
              <div className="student-home__stat">
                <CheckCircle />
                <div className="student-home__stat-text">
                  <strong>{correctAnswers}</strong>
                  <span>Correct</span>
                </div>
              </div>
              <div className="student-home__stat student-home__stat--accent">
                <Trophy />
                <div className="student-home__stat-text">
                  <strong>{scorePercent}%</strong>
                  <span>Score</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="student-home__body">
        {loading ? (
          <div className="analytics-page__state">
            <div className="questions-page__loader" />
            <p>Loading results…</p>
          </div>
        ) : !hasResults ? (
          <div className="analytics-page__state">
            <JournalCheck />
            <p>No test results yet</p>
            <span>
              Complete a test from{" "}
              <Link to="/testlobby">Tests &amp; Sections</Link> to see your
              results here.
            </span>
          </div>
        ) : (
          <>
            <section className="result-page__summary">
              <article className="result-page__summary-card result-page__summary-card--teal">
                <CheckCircle />
                <div>
                  <strong>{correctAnswers}</strong>
                  <span>Correct answers</span>
                </div>
              </article>
              <article className="result-page__summary-card result-page__summary-card--coral">
                <XCircle />
                <div>
                  <strong>{incorrectAnswers}</strong>
                  <span>Incorrect answers</span>
                </div>
              </article>
              <article className="result-page__summary-card result-page__summary-card--gold">
                <Clock />
                <div>
                  <strong>{Math.round(totalTime)}s</strong>
                  <span>Total time</span>
                </div>
              </article>
              <article
                className={`result-page__summary-card result-page__summary-card--score result-page__summary-card--${scoreTone}`}
              >
                <Trophy />
                <div>
                  <strong>{scorePercent}%</strong>
                  <span>Final score</span>
                </div>
              </article>
            </section>

            <section className="result-page__details">
              <header className="analytics-page__history-header">
                <h2>Question breakdown</h2>
                <span>
                  {correctAnswers} of {totalQuestions} answered correctly
                </span>
              </header>

              <div className="analytics-page__table-wrap">
                <table className="analytics-page__table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Your answer</th>
                      <th>Correct answer</th>
                      <th>Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testResults.attempts.map((attempt, index) => (
                      <tr key={attempt.question?._id ?? index}>
                        <td>
                          <span className="analytics-page__test-id">
                            {index + 1}
                          </span>
                        </td>
                        <td>{attempt.response || "—"}</td>
                        <td>{attempt.correctResponse || "—"}</td>
                        <td>{Math.round(attempt.timeTaken || 0)}s</td>
                        <td>
                          <span
                            className={`result-page__status result-page__status--${
                              attempt.isCorrect ? "correct" : "incorrect"
                            }`}
                          >
                            {attempt.isCorrect ? "Correct" : "Incorrect"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="result-page__actions">
              <Link to="/testlobby" className="result-page__btn result-page__btn--ghost">
                <ArrowLeft />
                Back to tests
              </Link>
              <Link to="/analytics" className="result-page__btn result-page__btn--primary">
                <JournalCheck />
                View all analytics
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
};

import React from "react";
import { CheckCircle, JournalBookmark } from "react-bootstrap-icons";

const FEATURES = [
  "Browse the full question bank",
  "Timed exams & quick quizzes",
  "Track your performance",
];

const AuthShell = ({ brandHeading, brandDesc, children }) => (
  <div className="auth-page">
    <div className="auth-page__glow auth-page__glow--1" aria-hidden="true" />
    <div className="auth-page__glow auth-page__glow--2" aria-hidden="true" />

    <div className="auth-page__shell">
      <aside className="auth-page__brand">
        <div className="auth-page__brand-top">
          <span className="auth-page__brand-icon">
            <JournalBookmark />
          </span>
          <p className="auth-page__eyebrow">
            Virtual Question <span className="auth-page__accent">Bank</span>
          </p>
          <h1>{brandHeading}</h1>
          <p className="auth-page__brand-desc">{brandDesc}</p>
        </div>

        <ul className="auth-page__features">
          {FEATURES.map((item) => (
            <li key={item}>
              <CheckCircle />
              {item}
            </li>
          ))}
        </ul>
      </aside>

      <section className="auth-page__panel">{children}</section>
    </div>
  </div>
);

export default AuthShell;

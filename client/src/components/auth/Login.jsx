import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { BoxArrowInRight, Envelope, Lock } from "react-bootstrap-icons";
import { signin } from "../../redux/userSclice";
import AuthShell from "./AuthShell";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await dispatch(
        signin({ email: formData.username, password: formData.password })
      ).unwrap();

      if (!response?.result?.role) {
        setError("Unable to determine user role. Please try again.");
        return;
      }
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        typeof err === "string"
          ? err
          : err.message || "Login failed, please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      brandHeading={
        <>
          Welcome <span className="auth-page__accent">back</span>
        </>
      }
      brandDesc="Your all-in-one platform for practice tests, quizzes, and analytics."
    >
      <header className="auth-page__card-head">
        <span className="auth-page__card-badge">
          <BoxArrowInRight />
        </span>
        <div>
          <h2>Sign in</h2>
          <span>Use your account to continue</span>
        </div>
      </header>

      {error && <div className="auth-page__error">{error}</div>}

      <form className="auth-page__form" onSubmit={handleLogin}>
        <label className="auth-page__field">
          <span>Username / Email</span>
          <div className="auth-page__input-wrap">
            <Envelope />
            <input
              type="text"
              name="username"
              placeholder="Enter your email"
              value={formData.username}
              onChange={handleChange}
              required
              autoComplete="username"
            />
          </div>
        </label>

        <label className="auth-page__field">
          <span>Password</span>
          <div className="auth-page__input-wrap">
            <Lock />
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
            />
          </div>
        </label>

        <div className="auth-page__row">
          <label className="auth-page__check">
            <input type="checkbox" />
            Remember me
          </label>
          <Link to="/forgotpassword" className="auth-page__link">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          className="auth-page__submit"
          disabled={loading}
        >
          <BoxArrowInRight />
          {loading ? "Signing in…" : "Login"}
        </button>
      </form>

      <footer className="auth-page__footer">
        <span>Don&apos;t have an account?</span>
        <Link to="/signup" className="auth-page__signup-btn">
          Create account
        </Link>
      </footer>
    </AuthShell>
  );
};

export default Login;

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  Envelope,
  Lock,
  Person,
  PersonPlus,
} from "react-bootstrap-icons";
import { signup } from "../../redux/userSclice";
import AuthShell from "./AuthShell";
import SignupProfilePhoto from "./SignupProfilePhoto";

const Signup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await dispatch(
        signup({
          email: formData.email,
          username: formData.username,
          password: formData.password,
          profilePicture,
        })
      ).unwrap();
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        typeof err === "string"
          ? err
          : err.message || "Signup failed, please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      brandHeading={
        <>
          Join us <span className="auth-page__accent">today</span>
        </>
      }
      brandDesc="Start your journey towards academic excellence with practice tests and analytics."
    >
      <header className="auth-page__card-head">
        <span className="auth-page__card-badge">
          <PersonPlus />
        </span>
        <div>
          <h2>Create account</h2>
          <span>Fill in your details to get started</span>
        </div>
      </header>

      {error && <div className="auth-page__error">{error}</div>}

      <form className="auth-page__form" onSubmit={handleSignup}>
        <SignupProfilePhoto onChange={setProfilePicture} />

        <label className="auth-page__field">
          <span>Username</span>
          <div className="auth-page__input-wrap">
            <Person />
            <input
              type="text"
              name="username"
              placeholder="Choose a username"
              value={formData.username}
              onChange={handleChange}
              required
              autoComplete="username"
            />
          </div>
        </label>

        <label className="auth-page__field">
          <span>Email</span>
          <div className="auth-page__input-wrap">
            <Envelope />
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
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
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="new-password"
            />
          </div>
        </label>

        <button
          type="submit"
          className="auth-page__submit"
          disabled={loading}
        >
          <PersonPlus />
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <footer className="auth-page__footer">
        <span>Already have an account?</span>
        <Link to="/login" className="auth-page__signup-btn">
          Sign in
        </Link>
      </footer>
    </AuthShell>
  );
};

export default Signup;

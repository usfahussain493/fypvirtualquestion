import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "../launchpad/Home";
import CustomNavbar from "../Navbar";
import Questions from "../quiz/Question";
import Login from "../auth/Login";
import Signup from "../auth/Signup";
import AdminDashboard from "../Admin/AdminDashboard";
import Test from "../test/Test";
import TestLoby from "../test/TestLoby";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentUser } from "../../redux/userSclice";
import { Result } from "../result/Result";
import AnalyticsPage from "../analytics/Analytics";
import AdminAnalytics from "../Admin/AdminAnalytics";
import QuizComponent from "../test/QuizComponent";

const LoadingScreen = () => (
  <div className="d-flex justify-content-center align-items-center min-vh-100">
    <div className="spinner-border text-primary" role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
  </div>
);

const Router = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const token = useSelector((state) => state.auth.token);

  const role = user?.role;
  const isAuthenticated = Boolean(token && user);
  const isStudent = role === "student";
  const isAdmin = role === "admin";

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken && !user) {
      dispatch(getCurrentUser());
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (user?.role) {
      localStorage.setItem("userRole", user.role);
    }
  }, [user]);

  if (token && !user) {
    return <LoadingScreen />;
  }

  return (
    <div>
      {isStudent && <CustomNavbar />}
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <Login />
          }
        />
        <Route
          path="/signup"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <Signup />
          }
        />

        {isStudent && (
          <>
            <Route path="/" element={<Home />} />
            <Route path="/question" element={<Questions />} />
            <Route path="/test" element={<Test />} />
            <Route path="/testlobby" element={<TestLoby />} />
            <Route path="/result" element={<Result />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/startquiz" element={<QuizComponent />} />
          </>
        )}

        {isAdmin && (
          <>
            <Route path="/" element={<AdminDashboard />} />
            <Route
              path="/adminanalytics/:userId"
              element={<AdminAnalytics />}
            />
          </>
        )}

        {!isAuthenticated && (
          <Route path="/" element={<Navigate to="/login" replace />} />
        )}

        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />}
        />
      </Routes>
    </div>
  );
};

export default Router;

import React from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { BoxArrowRight } from "react-bootstrap-icons";
import { performLogout } from "../../utils/logout";

const Logout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = () => {
    performLogout(dispatch, navigate);
  };

  return (
    <div className="logout-panel text-center py-5">
      <div className="logout-panel__icon">
        <BoxArrowRight size={48} />
      </div>
      <h3 className="mb-2">Sign out</h3>
      <p className="text-muted mb-4">
        You will be redirected to the login page immediately.
      </p>
      <button
        type="button"
        className="btn btn-danger btn-lg px-5"
        onClick={handleLogout}
      >
        Logout now
      </button>
    </div>
  );
};

export default Logout;

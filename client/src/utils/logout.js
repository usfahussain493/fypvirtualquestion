import { logout } from "../redux/userSclice";

export const performLogout = (dispatch, navigate) => {
  dispatch(logout());
  localStorage.clear();
  navigate("/login", { replace: true });
};

import { configureStore } from "@reduxjs/toolkit";
import testSclice from "./testSclice";
import authSlice from "./userSclice";

export default configureStore({
  reducer: {
    test: testSclice,
    auth: authSlice,
  },
});

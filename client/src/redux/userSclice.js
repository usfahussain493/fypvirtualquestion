import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "./api";

// Initial state
const initialState = {
  user: null,
  token: localStorage.getItem("token") || null, // Load token from localStorage
  isLoading: false,
  error: null,
  userDetail: {},
  notifications: [], // Add notifications to the state

};

export const getTestList = createAsyncThunk("getTestList", async (payload) => {
  try {
    const response = await api.test(payload);
    return { response, payload };
  } catch (error) {
    return error.response;
  }
});

export const signin = createAsyncThunk(
  "auth/signin",
  async (payload, { rejectWithValue }) => {
    // Removed destructuring
    try {
      const response = await api.signIn(payload);
      if (response.status === 200) {
        const { token } = response.data;
        localStorage.setItem("token", token); // Save token in localStorage
        return response.data;
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Signin failed");
    }
  }
);

export const signup = createAsyncThunk(
  "auth/signup",
  async (
    { email, username, password, profilePicture },
    { rejectWithValue }
  ) => {
    try {
      let payload;

      if (profilePicture) {
        const formData = new FormData();
        formData.append("email", email);
        formData.append("username", username);
        formData.append("password", password);
        formData.append("profilePicture", profilePicture);
        payload = formData;
      } else {
        payload = { email, username, password };
      }

      const response = await api.signUp(payload);
      if (response.status === 201) {
        const { token } = response.data;
        localStorage.setItem("token", token);
        return response.data;
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Signup failed");
    }
  }
);

export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getUserDetail();
      return response?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch user"
      );
    }
  }
);

export const uploadProfilePicture = createAsyncThunk(
  "auth/uploadProfilePicture",
  async (file, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("profilePicture", file);
      const response = await api.uploadProfilePicture(formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to upload profile picture"
      );
    }
  }
);

export const addNotification = createAsyncThunk(
  "auth/addNotification",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.addNotification(payload);
      if (response.status === 201) {
        return response;
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Signup failed");
    }
  }
);


// Auth slice
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem("token");
      localStorage.removeItem("userRole");
      localStorage.removeItem("userDetail");
    },
  },
  extraReducers: (builder) => {
    builder
      // Signin
      .addCase(signin.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.result;
        state.token = action.payload.token;
        localStorage.setItem("token", action.payload.token);
        localStorage.setItem("userDetail", action.payload.result._id);
        localStorage.setItem("userRole", action.payload.result.role);
        state.error = null;
      })
      .addCase(signin.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "An unknown error occurred"; // Use action.payload directly
      })
      .addCase(signup.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.result;
        state.token = action.payload.token;
        state.error = null;
        localStorage.setItem("token", action.payload.token);
        localStorage.setItem("userDetail", action.payload.result._id);
        localStorage.setItem("userRole", action.payload.result.role);
      })
      .addCase(signup.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "An unknown error occurred"; // Use action.payload directly
      })
      .addCase(getCurrentUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.result;
        state.error = null;
        state.notifications = action.payload.notifications || [];
        if (action.payload.result?._id) {
          localStorage.setItem("userDetail", action.payload.result._id);
        }
        if (action.payload.result?.role) {
          localStorage.setItem("userRole", action.payload.result.role);
        }
      })
      .addCase(getCurrentUser.rejected, (state, action) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.error = action.payload;
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userDetail");
      })
      .addCase(addNotification.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addNotification.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;
         state.notifications.push(action.payload); // Push the new notification

        // state.notification = action.payload;
      })
      .addCase(addNotification.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(uploadProfilePicture.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(uploadProfilePicture.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.result;
        state.error = null;
      })
      .addCase(uploadProfilePicture.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { logout } = authSlice.actions;

export default authSlice.reducer;

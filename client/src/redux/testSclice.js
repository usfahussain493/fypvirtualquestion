import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "./api";

export const getTestList = createAsyncThunk("getTestList", async (payload) => {
  try {
    const response = await api.test(payload); // Ensure this API call works correctly
    const { data } = response;
    if (!data.testId) {
      throw new Error("Test ID is missing in the response");
    }
    return data; // Return `data` directly
  } catch (error) {
    console.error("Error in getTestList API call:", error.message);
    throw error;
  }
});

export const submitTest = createAsyncThunk("submitTest", async (payload) => {
  console.log(payload, "payload");
  try {
    const response = await api.submitTest(payload); // Ensure this API call works correctly
    return response; // Return `data` directly
  } catch (error) {
    console.error("Error in getTestList API call:", error.message);
    throw error;
  }
});

export const getTestResult = createAsyncThunk(
  "getTestResult",
  async (payload) => {
    try {
      const response = await api.getTestResult(payload); // Ensure this API call works correctly
      const data = response;
      return data; // Return `data` directly
    } catch (error) {
      console.error("Error in getTestList API call:", error.message);
      throw error;
    }
  }
);

export const getAllTestResults = createAsyncThunk(
  "getAllTestResults",
  async (payload) => {
    try {
      const response = await api.getAllTestResults(payload); // Ensure this API call works correctly
      const data = response;
      return data; // Return `data` directly
    } catch (error) {
      console.error("Error in getTestList API call:", error.message);
      throw error;
    }
  }
);

export const getAnalytics = createAsyncThunk(
  "getAnalytics",
  async ({ userId }) => {
    try {
      const response = await api.getAnalytics(userId);
      return response; // Return the data
    } catch (error) {
      console.error("Error in getAnalytics API call:", error.message);
      throw error;
    }
  }
);




const initialState = {
  testId: null,
  questions: [], // Initialize questions as an empty array
  fullTest: {},
  currentQuestionIndex: 0,
  answers: {},
  markedQuestions: {},
  testResult: [],
  chartData: {},
  loading: false,
  error: null,
  analytics: {},
};

const testSlice = createSlice({
  name: "test",
  initialState,
  reducers: {
    setTest(state, action) {
      state.testId = action.payload.testId;
      state.questions = action.payload.questions;
    },
    setCurrentQuestionIndex(state, action) {
      state.currentQuestionIndex = action.payload;
    },
    setAnswer(state, action) {
      const { questionId, answer } = action.payload;
      state.answers[questionId] = answer;
    },
    resetTest(state) {
      state.testId = null;
      state.questions = [];
      state.currentQuestionIndex = 0;
      state.answers = {};
      state.markedQuestions = {};
    },
    markQuestion(state, action) {
      const questionId = action.payload;
      if (state.markedQuestions[questionId]) {
        delete state.markedQuestions[questionId];
      } else {
        state.markedQuestions[questionId] = true;
      }
    },

  },
  extraReducers: (builder) => {
    builder
      .addCase(getTestList.pending, (state) => {
        state.loading = true;
      })
      .addCase(getTestList.fulfilled, (state, action) => {
        state.loading = false;
        state.fullTest = action.payload;
        state.testId = action.payload?.testId || null;

        const data = action.payload || {};
        if (Array.isArray(data.questions)) {
          state.questions = data.questions;

          state.questions.forEach((question) => {
            if (!state.markedQuestions[question._id]) {
              state.markedQuestions[question._id] = false;
            }
          });
        } else {
          state.questions = [];
          console.error("Invalid question data format.");
        }

        state.activeQuestion = state.questions[0] || null;
      })

      .addCase(getTestList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(submitTest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitTest.fulfilled, (state, action) => {
        state.loading = false;
        state.testResult = action.payload.data;
        state.error = null;
        state.testId = null;
        state.fullTest = {};
        state.questions = [];
      })
      .addCase(submitTest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "An unknown error occurred"; // Use action.payload directly
      })
      .addCase(getTestResult.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTestResult.fulfilled, (state, action) => {
        state.loading = false;
        state.testResult = action.payload.data;
        state.error = null;
      })
      .addCase(getTestResult.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "An unknown error occurred"; // Use action.payload directly
      })
      .addCase(getAllTestResults.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllTestResults.fulfilled, (state, action) => {
        state.loading = false;
        state.chartData = action.payload.data;
        state.error = null;
      })
      .addCase(getAllTestResults.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "An unknown error occurred"; // Use action.payload directly
      })
      .addCase(getAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.analytics = action.payload.data;
        state.error = null;
      })
      .addCase(getAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "An unknown error occurred"; // Use action.payload directly
      })
  },
});

export const {
  setTest,
  setCurrentQuestionIndex,
  setAnswer,
  resetTest,
  markQuestion,
} = testSlice.actions;

export default testSlice.reducer;

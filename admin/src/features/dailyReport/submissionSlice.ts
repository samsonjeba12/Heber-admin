import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import type {
  SubmissionState,
  CreateSubmissionData,
  UpdateSubmissionData,
} from '@/types/submission';

const BASE_URL = 'http://localhost:5000/api';

// Helper: get auth token from localStorage
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const initialState: SubmissionState = {
  submissions: [],
  loading: false,
  error: null,
  successMessage: null,
};

// Admin: get all submissions
export const fetchAllSubmissions = createAsyncThunk(
  'submissions/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${BASE_URL}/submissions`, {
        headers: getAuthHeaders(),
      });
      return res.data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch submissions');
    }
  }
);

// Admin: update submission
export const updateSubmission = createAsyncThunk(
  'submissions/update',
  async ({ id, ...updateData }: UpdateSubmissionData, { rejectWithValue }) => {
    try {
      const res = await axios.put(`${BASE_URL}/submissions/${id}`, updateData, {
        headers: getAuthHeaders(),
      });
      return res.data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(error.response?.data?.message || 'Failed to update submission');
    }
  }
);

// Admin: delete submission
export const deleteSubmission = createAsyncThunk(
  'submissions/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await axios.delete(`${BASE_URL}/submissions/${id}`, {
        headers: getAuthHeaders(),
      });
      return id;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(error.response?.data?.message || 'Failed to delete submission');
    }
  }
);

// User: create submission
export const createSubmission = createAsyncThunk(
  'submissions/create',
  async (data: CreateSubmissionData, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${BASE_URL}/submissions`, data, {
        headers: getAuthHeaders(),
      });
      return res.data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(error.response?.data?.message || 'Failed to submit');
    }
  }
);

const submissionSlice = createSlice({
  name: 'submissions',
  initialState,
  reducers: {
    clearMessages(state) {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    const setPending = (state: SubmissionState) => {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
    };
    const setRejected = (state: SubmissionState, action: { payload: unknown }) => {
      state.loading = false;
      state.error = action.payload as string;
    };

    // Fetch all
    builder.addCase(fetchAllSubmissions.pending, setPending);
    builder.addCase(fetchAllSubmissions.fulfilled, (state, action) => {
      state.loading = false;
      state.submissions = action.payload.submissions;
    });
    builder.addCase(fetchAllSubmissions.rejected, setRejected);

    // Update
    builder.addCase(updateSubmission.pending, setPending);
    builder.addCase(updateSubmission.fulfilled, (state, action) => {
      state.loading = false;
      const idx = state.submissions.findIndex(
        (s) => s._id === action.payload.submission._id
      );
      if (idx !== -1) state.submissions[idx] = action.payload.submission;
      state.successMessage = 'Submission updated!';
    });
    builder.addCase(updateSubmission.rejected, setRejected);

    // Delete
    builder.addCase(deleteSubmission.pending, setPending);
    builder.addCase(deleteSubmission.fulfilled, (state, action) => {
      state.loading = false;
      state.submissions = state.submissions.filter((s) => s._id !== action.payload);
      state.successMessage = 'Submission deleted!';
    });
    builder.addCase(deleteSubmission.rejected, setRejected);

    // Create
    builder.addCase(createSubmission.pending, setPending);
    builder.addCase(createSubmission.fulfilled, (state, action) => {
      state.loading = false;
      state.submissions.unshift(action.payload.submission);
      state.successMessage = 'Report submitted successfully!';
    });
    builder.addCase(createSubmission.rejected, setRejected);
  },
});

export const { clearMessages } = submissionSlice.actions;
export default submissionSlice.reducer;

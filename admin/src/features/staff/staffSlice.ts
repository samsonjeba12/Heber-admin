import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import type { Staff, StaffState } from '@/types/staff';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://117.232.64.75/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for auth tokens if needed
api.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if required
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      return Promise.reject(new Error(error.response.data.message || 'Server error'));
    } else if (error.request) {
      // Request made but no response received
      return Promise.reject(new Error('Network error: Unable to connect to server'));
    } else {
      // Something else happened
      return Promise.reject(error);
    }
  }
);

export const fetchStaff = createAsyncThunk(
  'staff/fetchStaff',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/staff/');
      const data = response.data;
      // API returns array directly, no success wrapper
      if (Array.isArray(data)) {
        return data as Staff[];
      } else {
        return rejectWithValue('Invalid response format');
      }
    } catch (error) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('An unknown error occurred');
    }
  }
); 

export const getIndividualStaff = createAsyncThunk(
  'staff/individualStaff',
  async (staffid: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/staff/${staffid}`);
      const data = response.data;
      if (data) {
        return data; // Return the single staff object directly
      } else {
        console.log(data);
        return rejectWithValue(data.message);
      }
    } catch (error) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('An unknown error occurred');
    }
  }
);


export const updateStaff = createAsyncThunk(
  'staff/updateStaff',
  async ({ _id, data }: { _id: string | undefined  ; data: Partial<Staff> }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/staff/${_id}`, data);
      const responseData = response.data;
      if (responseData.success) {
        return responseData.data ;
      } else {
        return rejectWithValue(responseData.message || 'Failed to update staff data');
      }
    } catch (error) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('An unknown error occurred');
    }
  }
);

const initialState: StaffState = {
  staff: [],
  loading: false,
  error: null,
  currentStaff: null,
  getallStaff: null,
  filteredStaff: [],
};


const staffSlice = createSlice({
  name: 'staff',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentStaff: (state) => {
      state.currentStaff = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Staff
      .addCase(fetchStaff.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStaff.fulfilled, (state, action: PayloadAction<Staff[]>) => {
        state.loading = false;
        state.staff = action.payload;
      })
      .addCase(fetchStaff.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Get Individual Staff
      .addCase(getIndividualStaff.pending, (state) => {
        state.loading = true;
        state.error = null;
      }) 
      .addCase(getIndividualStaff.fulfilled, (state, action: PayloadAction<Staff>) => {
        state.loading = false;
        state.currentStaff = action.payload; // Store the single staff object directly
        // Optionally update in staff array if needed
        const index = state.staff.findIndex(staff => staff._id === action.payload._id);
        if (index !== -1) {
          state.staff[index] = action.payload;
        } else {
          // Or add to staff array if not present
          state.staff.push(action.payload);
        }
      })

      .addCase(getIndividualStaff.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update Staff
      .addCase(updateStaff.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateStaff.fulfilled, (state, action: PayloadAction<Staff>) => {
        state.loading = false;
        state.currentStaff = action.payload;
        // Update in staff array if exists
        const index = state.staff.findIndex(staff => staff._id === action.payload._id);
        if (index !== -1) {
          state.staff[index] = action.payload;
        }
      })
      .addCase(updateStaff.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  }
});

export const { clearError, clearCurrentStaff } = staffSlice.actions;
export default staffSlice.reducer;
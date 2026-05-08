/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE_URL = 'http://117.232.64.75/api';

export interface Course {
  _id: string;
  paper_code: string;
  paper_title: string;
  paper_type: string;
  language_type: string;
  __v?: number;
  createdAt?: string;
  updatedAt?: string;
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalCourses: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface ApiResponse {
  courses: Course[];
  pagination: Pagination;
}

interface CourseState {
  courses: Course[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  pagination: Pagination | null;
  page: number;
  limit: number;
}

const initialState: CourseState = {
  courses: [],
  loading: false,
  error: null,
  searchTerm: '',
  pagination: null,
  page: 1,
  limit: 25, // Default to 25 records per page
};

// Async thunk for fetching courses with pagination
// In your courseSlice, try without the limit parameter first
// Remove page and limit from fetchCourses call
export const fetchCourses = createAsyncThunk(
  'courses/fetchCourses',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get<ApiResponse>(`${API_BASE_URL}/admin/course_master`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch courses');
    }
  }
);
 
const courseSlice = createSlice({
  name: 'courses',
  initialState,
  reducers: {
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.limit = action.payload;
      state.page = 1; // Reset to first page when changing limit
    },
    addCourse: (state, action: PayloadAction<Course>) => {
      state.courses.push(action.payload);
    },
    updateCourse: (state, action: PayloadAction<Course>) => {
      const index = state.courses.findIndex(course => course._id === action.payload._id);
      if (index !== -1) {
        state.courses[index] = action.payload;
      }
    },
    deleteCourse: (state, action: PayloadAction<string>) => {
      state.courses = state.courses.filter(course => course._id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCourses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload.courses;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  setSearchTerm, 
  clearError, 
  setPage, 
  setLimit, 
  addCourse, 
  updateCourse, 
  deleteCourse 
} = courseSlice.actions;

export default courseSlice.reducer;
/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE_URL = 'http://117.232.64.75/api';

export interface TimetableHour {
  hour: number;
  staffid: string;
  staffName: string;
  paperCode: string;
  paperTitle: string;
  paperType: string;
}

export interface TimetableDay {
  dayOrder: number;
  hours: TimetableHour[];
}

export interface Section {
  section_name: string;
  section_shift: string;
  TimeTable: TimetableDay[];
}

export interface Year {
  year: number;
  sections: Section[];
}

export interface Program {
  program_id: string;
  program_name: string;
  years: Year[];
}

export interface Department {
  _id: string;
  department_name: string;
  programs: Program[];
  createdAt?: string;
  updatedAt?: string;
}

interface DepartmentState {
  departments: Department[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  page: number;
  limit: number;
}

const initialState: DepartmentState = {
  departments: [],
  loading: false,
  error: null,
  searchTerm: '',
  page: 1,
  limit: 25,
};

// Async thunk for fetching departments
export const fetchDepartments = createAsyncThunk(
  'departments/fetchDepartments',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/departments`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch departments');
    }
  }
);

const departmentSlice = createSlice({
  name: 'departments',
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
      state.page = 1;
    },
    addDepartment: (state, action: PayloadAction<Department>) => {
      state.departments.push(action.payload);
    },
    updateDepartment: (state, action: PayloadAction<Department>) => {
      const index = state.departments.findIndex(dept => dept._id === action.payload._id);
      if (index !== -1) {
        state.departments[index] = action.payload;
      }
    },
    deleteDepartment: (state, action: PayloadAction<string>) => {
      state.departments = state.departments.filter(dept => dept._id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDepartments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.loading = false;
        // Handle different response structures
        const departmentsData = action.payload.departments || action.payload.data || action.payload;
        state.departments = Array.isArray(departmentsData) ? departmentsData : [];
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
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
  addDepartment, 
  updateDepartment, 
  deleteDepartment 
} = departmentSlice.actions;

export default departmentSlice.reducer;
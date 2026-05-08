/* eslint-disable @typescript-eslint/no-explicit-any */
// features/programs/programsSlice.ts
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

// Define proper types for your program data
interface Program {
  id: string;
  stream: string;
  pgm_type: string;
  pgm_name: string;
  dept_name: string;
  months: string;
  sems: string;
  shift: string;
  description: string;
  createdat: string;
  originalData: any;
}

interface ProgramsState {
  data: Program[];
  filteredData: Program[];
  filteredByType: Program[];
  filteredByStream: Program[];
  filteredByDepartment: Program[];
  filters: {
    programType: string;
    stream: string;
    department: string;
  };
  loading: boolean;
  error: string | null;
}

// Async thunk for fetching programs using Axios
export const fetchPrograms = createAsyncThunk(
  'programs/fetchPrograms',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://117.232.64.75/api/admin/programs');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const initialState: ProgramsState = {
  data: [],
  filteredData: [],
  filteredByType: [],
  filteredByStream: [],
  filteredByDepartment: [],
  filters: {
    programType: '',
    stream: '',
    department: ''
  },
  loading: false,
  error: null,
};

const programsSlice = createSlice({
  name: 'programs',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    
    // Set filter criteria
    setProgramTypeFilter: (state, action: PayloadAction<string>) => {
      state.filters.programType = action.payload;
    },
    
    setStreamFilter: (state, action: PayloadAction<string>) => {
      state.filters.stream = action.payload;
    },
    
    setDepartmentFilter: (state, action: PayloadAction<string>) => {
      state.filters.department = action.payload;
    },
    
    // Clear all filters
    clearFilters: (state) => {
      state.filters = {
        programType: '',
        stream: '',
        department: ''
      };
      state.filteredData = state.data;
      state.filteredByType = [];
      state.filteredByStream = [];
      state.filteredByDepartment = [];
    },
    
    // Apply filters with proper chaining
    applyFilters: (state) => {
      const { programType, stream, department } = state.filters;
      
      let filtered = [...state.data];
      
      // Apply program type filter
      if (programType) {
        filtered = filtered.filter(item => 
          item.pgm_type?.toLowerCase().includes(programType.toLowerCase())
        );
      }
      
      // Apply stream filter
      if (stream) {
        filtered = filtered.filter(item => 
          item.stream?.toLowerCase().includes(stream.toLowerCase())
        );
      }
      
      // Apply department filter
      if (department) {
        filtered = filtered.filter(item => 
          item.dept_name?.toLowerCase().includes(department.toLowerCase())
        );
      }
      
      state.filteredData = filtered;
    },
    
    // Individual filter actions
    filterByProgramType: (state, action: PayloadAction<string>) => {
      if (!action.payload) {
        state.filteredData = state.data;
      } else {
        state.filteredData = state.data.filter(item => 
          item.pgm_type?.toLowerCase().includes(action.payload.toLowerCase())
        );
      }
    },
    
    filterByStream: (state, action: PayloadAction<string>) => {
      if (!action.payload) {
        state.filteredData = state.data;
      } else {
        state.filteredData = state.data.filter(item => 
          item.stream?.toLowerCase().includes(action.payload.toLowerCase())
        );
      }
    },
    
    filterByDepartment: (state, action: PayloadAction<string>) => {
      if (!action.payload) {
        state.filteredData = state.data;
      } else {
        state.filteredData = state.data.filter(item => 
          item.dept_name?.toLowerCase().includes(action.payload.toLowerCase())
        );
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPrograms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPrograms.fulfilled, (state, action) => {
        state.loading = false;
        
        const transformProgramData = (apiData: any): Program[] => {
          if (!apiData || !apiData.departments || !Array.isArray(apiData.departments)) return [];

          const transformedData: Program[] = [];

          for (const department of apiData.departments) {
            if (!department.program_Types || !Array.isArray(department.program_Types)) continue;
            
            for (const programType of department.program_Types) {
              if (!programType.programs || !Array.isArray(programType.programs)) continue;
              
              for (const program of programType.programs) {
                transformedData.push({
                  id: program._id || program.program_id || Math.random().toString(36).substr(2, 9),
                  stream: program.stream,
                  pgm_type: programType.program_type ? programType.program_type.toLowerCase() : '',
                  pgm_name: program.program_name || '',
                  dept_name: department.department_name || '',
                  months: program.total_years ? (program.total_years * 12).toString() : '0',
                  sems: program.total_semester ? program.total_semester.toString() : '0',
                  shift: "I",
                  description: program.program_name || '',
                  createdat: new Date().toLocaleString(),
                  originalData: program
                });
              }
            }
          }

          return transformedData;
        };

        const transformedData = transformProgramData(action.payload);
        state.data = transformedData;
        state.filteredData = transformedData;
        state.error = null;
      })
      .addCase(fetchPrograms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  setProgramTypeFilter, 
  setStreamFilter, 
  setDepartmentFilter, 
  clearFilters, 
  applyFilters,
  filterByProgramType,
  filterByStream,
  filterByDepartment
} = programsSlice.actions;

export default programsSlice.reducer;
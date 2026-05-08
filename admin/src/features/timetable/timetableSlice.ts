/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

// Define interfaces (unchanged)
export interface Course {
  _id: string;
  Course_code: string;
  Course_title: string;
  Course_type: string;
  language_type: string;
  paper_code?: string;
  paper_title?: string;
  paper_type?: string;
}

export interface Staff {
  _id: string;
  staffname: string;
  staffid: string;
  alt_staffid?: string;
  department: string;
  designation: string;
  salute: string;
  phones: string[];
  email: string;
}

export interface Hour {
  _id: string;
  hour: number;
  staffid: string;
  staffName: string;
  paperCode: string;
  paperTitle: string;
  paperType: string;
}

export interface Day {
  _id: string;
  dayOrder: number;
  hours: Hour[];
}

export interface Section {
  _id: string;
  section_name: string;
  section_shift: string;
  TimeTable: Day[];
}

export interface Year {
  _id: string;
  year: number;
  sections: Section[];
}

export interface Program {
  _id: string;
  program_id: string;
  program_name: string;
  years: Year[];
}

export interface Department {
  _id: string;
  department_name: string;
  programs: Program[];
}

export interface TimetableState {
  courses: Course[];
  staff: Staff[];
  departments: Department[];
  programs: any[];
  loading: boolean;
  error: string | null;
  selectedDepartment: string;
  selectedProgram: string;
  selectedYear: number;
  selectedSection: string;
  updateLoading: boolean;
  updateError: string | null;
}

export interface UpdateTimetableCellPayload {
  departmentName: string;
  programId: string;
  year: number;
  sectionName: string;
  dayOrder: number;
  hour: number;
  paperCode: string;
  paperTitle: string;
  paperType: string;   
  staffid: string;
  staffName: string;
}

export interface ClearTimetableCellPayload {
  departmentName: string;
  programId: string;
  year: number;
  sectionName: string;
  dayOrder: number;
  hour: number;
}

const initialState: TimetableState = {
  courses: [],
  staff: [],
  departments: [],
  programs: [],
  loading: false,
  error: null,
  selectedDepartment: '',
  selectedProgram: '',
  selectedYear: 0,
  selectedSection: '',
  updateLoading: false,
  updateError: null,
};

const API_BASE_URL = 'http://117.232.64.75/api/';

// Async thunks for API calls
export const fetchTimetableData = createAsyncThunk(
  'timetable/fetchData',
  async (_, { rejectWithValue }) => {
    try {
      const [coursesResponse, staffResponse, departmentsResponse, programsResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/admin/course_master`),
        axios.get(`${API_BASE_URL}/staff`),
        axios.get(`${API_BASE_URL}/admin/departments`),
        axios.get(`${API_BASE_URL}/admin/programs`),
      ]);

      return {
        courses: coursesResponse.data.courses || coursesResponse.data.data || [],
        staff: staffResponse.data.staff || staffResponse.data.data || [],
        departments: departmentsResponse.data.departments || departmentsResponse.data.data || [],
        programs: programsResponse.data.programs || programsResponse.data.data || [],
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch data');
    }
  }
);

// Async thunk for updating timetable cell
export const updateTimetableCellAPI = createAsyncThunk(
  'timetable/updateCell',
  async (payload: UpdateTimetableCellPayload, { rejectWithValue }) => {
    try {
      const {
        departmentName,
        programId,
        year,
        sectionName,
        dayOrder,
        hour,
        paperCode,
        paperTitle,
        paperType,
        staffid,
        staffName
      } = payload;

      // Encode parameters for URL
      const encodedDepartmentName = encodeURIComponent(departmentName);
      const encodedSectionName = encodeURIComponent(sectionName);
      const encodedStaffName = encodeURIComponent(staffName);
      const encodedPaperTitle = encodeURIComponent(paperTitle);
      const encodedPaperType = encodeURIComponent(paperType);

      const url = `${API_BASE_URL}/admin/timetable/update/${encodedDepartmentName}/${programId}/${year}/${encodedSectionName}/${dayOrder}/${hour}?staffid=${staffid}&staffName=${encodedStaffName}&paperCode=${paperCode}&paperTitle=${encodedPaperTitle}&paperType=${encodedPaperType}`;

      console.log('Update URL:', url); // Debug log
      const response = await axios.put(url);

      return {
        ...payload,
        serverResponse: response.data
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update timetable');
    }
  }
);

// Async thunk for clearing timetable cell
export const clearTimetableCellAPI = createAsyncThunk(
  'timetable/clearCell',
  async (payload: ClearTimetableCellPayload, { rejectWithValue }) => {
    try {
      const {
        departmentName,
        programId,
        year,
        sectionName,
        dayOrder,
        hour
      } = payload;

      // Encode parameters for URL
      const encodedDepartmentName = encodeURIComponent(departmentName);
      const encodedSectionName = encodeURIComponent(sectionName);

      const url = `${API_BASE_URL}/admin/timetable/clear/${encodedDepartmentName}/${programId}/${year}/${encodedSectionName}/${dayOrder}/${hour}`;

      const response = await axios.put(url);

      return {
        ...payload,
        serverResponse: response.data
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to clear timetable cell');
    }
  }
);

const timetableSlice = createSlice({
  name: 'timetable',
  initialState,
  reducers: {
    setSelectedDepartment: (state, action: PayloadAction<string>) => {
      state.selectedDepartment = action.payload;
      state.selectedProgram = '';
      state.selectedYear = 0;
      state.selectedSection = '';
    },
    setSelectedProgram: (state, action: PayloadAction<string>) => {
      state.selectedProgram = action.payload;
      state.selectedYear = 0;
      state.selectedSection = '';
    },
    setSelectedYear: (state, action: PayloadAction<number>) => {
      state.selectedYear = action.payload;
      state.selectedSection = '';
    },
    setSelectedSection: (state, action: PayloadAction<string>) => {
      state.selectedSection = action.payload;
    },
    // Local update for immediate UI feedback
    updateTimetableCell: (state, action: PayloadAction<UpdateTimetableCellPayload>) => {
      const {
        departmentName,
        programId,
        year,
        sectionName,
        dayOrder,
        hour,
        paperCode,
        paperTitle,
        paperType,
        staffid,
        staffName
      } = action.payload;

      // Find and update the specific timetable cell
      const department = state.departments.find(d => d.department_name === departmentName);
      if (!department) return;

      const program = department.programs.find(p => p.program_id === programId);
      if (!program) return;

      const yearData = program.years.find(y => y.year === year);
      if (!yearData) return;

      const section = yearData.sections.find(s => s.section_name === sectionName);
      if (!section) return;

      const day = section.TimeTable.find(d => d.dayOrder === dayOrder);
      if (!day) return;

      const hourData = day.hours.find(h => h.hour === hour);
      if (hourData) {
        hourData.paperCode = paperCode;
        hourData.paperTitle = paperTitle;
        hourData.paperType = paperType;  
        hourData.staffid = staffid;
        hourData.staffName = staffName;
      }
    },
    // Local clear for immediate UI feedback
    clearTimetableCell: (state, action: PayloadAction<ClearTimetableCellPayload>) => {
      const {
        departmentName,
        programId,
        year,
        sectionName,
        dayOrder,
        hour
      } = action.payload;

      // Find and clear the specific timetable cell
      const department = state.departments.find(d => d.department_name === departmentName);
      if (!department) return;

      const program = department.programs.find(p => p.program_id === programId);
      if (!program) return;

      const yearData = program.years.find(y => y.year === year);
      if (!yearData) return;

      const section = yearData.sections.find(s => s.section_name === sectionName);
      if (!section) return;

      const day = section.TimeTable.find(d => d.dayOrder === dayOrder);
      if (!day) return;

      const hourData = day.hours.find(h => h.hour === hour);
      if (hourData) {
        hourData.paperCode = '';
        hourData.paperTitle = '';
        hourData.paperType = '';  
        hourData.staffid = '';
        hourData.staffName = '';
      }
    },
    // Remove localStorage related actions since we're using API only
    clearFilters: (state) => {
      state.selectedDepartment = '';
      state.selectedProgram = '';
      state.selectedYear = 0;
      state.selectedSection = '';
    },
    clearError: (state) => {
      state.error = null;
      state.updateError = null;
    },
    clearUpdateError: (state) => {
      state.updateError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch timetable data
      .addCase(fetchTimetableData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTimetableData.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload.courses;
        state.staff = action.payload.staff;
        state.departments = action.payload.departments;
        state.programs = action.payload.programs;
        state.error = null;
        
        // Remove localStorage loading since we're using API only
      })
      .addCase(fetchTimetableData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update timetable cell
      .addCase(updateTimetableCellAPI.pending, (state) => {
        state.updateLoading = true;
        state.updateError = null;
      })
      .addCase(updateTimetableCellAPI.fulfilled, (state) => {
        state.updateLoading = false;
        state.updateError = null;
        // Successfully updated via API - no need for localStorage
        console.log('Timetable cell updated successfully via API');
      })
      .addCase(updateTimetableCellAPI.rejected, (state, action) => {
        state.updateLoading = false;
        state.updateError = action.payload as string;
        // Optionally, you could revert the local changes if the API call fails
        console.error('Failed to update timetable cell via API:', action.payload);
      })
      // Clear timetable cell
      .addCase(clearTimetableCellAPI.pending, (state) => {
        state.updateLoading = true;
        state.updateError = null;
      })
      .addCase(clearTimetableCellAPI.fulfilled, (state) => {
        state.updateLoading = false;
        state.updateError = null;
        // Successfully cleared via API - no need for localStorage
        console.log('Timetable cell cleared successfully via API');
      })
      .addCase(clearTimetableCellAPI.rejected, (state, action) => {
        state.updateLoading = false;
        state.updateError = action.payload as string;
        console.error('Failed to clear timetable cell via API:', action.payload);
      });
  },
});

export const {
  setSelectedDepartment,
  setSelectedProgram,
  setSelectedYear,
  setSelectedSection,
  updateTimetableCell,
  clearTimetableCell,
  clearFilters,
  clearError,
  clearUpdateError,
} = timetableSlice.actions;

// Selectors (unchanged)
export const selectCourses = (state: { timetable: TimetableState }) => state.timetable.courses;
export const selectStaff = (state: { timetable: TimetableState }) => state.timetable.staff;
export const selectDepartments = (state: { timetable: TimetableState }) => state.timetable.departments;
export const selectPrograms = (state: { timetable: TimetableState }) => state.timetable.programs;
export const selectLoading = (state: { timetable: TimetableState }) => state.timetable.loading;
export const selectError = (state: { timetable: TimetableState }) => state.timetable.error;
export const selectSelectedDepartment = (state: { timetable: TimetableState }) => state.timetable.selectedDepartment;
export const selectSelectedProgram = (state: { timetable: TimetableState }) => state.timetable.selectedProgram;
export const selectSelectedYear = (state: { timetable: TimetableState }) => state.timetable.selectedYear;
export const selectSelectedSection = (state: { timetable: TimetableState }) => state.timetable.selectedSection;
export const selectUpdateLoading = (state: { timetable: TimetableState }) => state.timetable.updateLoading;
export const selectUpdateError = (state: { timetable: TimetableState }) => state.timetable.updateError;

// Complex selector for filtered timetable (unchanged)
export const selectFilteredTimetable = (state: { timetable: TimetableState }) => {
  const { departments, selectedDepartment, selectedProgram, selectedYear, selectedSection } = state.timetable;
  
  if (!selectedDepartment || !selectedProgram || !selectedYear || !selectedSection) {
    return null;
  }

  if (!Array.isArray(departments) || departments.length === 0) return null;

  const department = departments.find(d => d.department_name === selectedDepartment);
  if (!department || !department.programs) return null;

  const program = department.programs.find(p => p.program_id === selectedProgram);
  if (!program || !program.years) return null;

  const year = program.years.find(y => y.year === selectedYear);
  if (!year || !year.sections) return null;

  const section = year.sections.find(s => s.section_name === selectedSection);
  if (!section || !section.TimeTable) return null;

  return section.TimeTable;
};

export default timetableSlice.reducer;
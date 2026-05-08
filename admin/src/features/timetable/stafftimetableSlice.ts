/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

export interface Course {
  _id: string;
  Course_code: string;
  Course_title: string;
  Course_type: string;
  language_type: string;
  paper_code?: string;
  paper_title?: string;
  paper_type?: string;
  __v: number;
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
  createdAt: string;
  updatedAt: string;
  __v: number;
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

export interface StaffTimetableState {
  courses: Course[];
  staff: Staff[];
  departments: Department[];
  loading: boolean;
  error: string | null;
  selectedStaff: Staff | null;
  staffTimetable: any[];
  fixedStaffId: string; // Fixed staff ID for filtering
}

export interface StaffClassSchedule {
  department: string;
  program: string;
  year: number;
  section: string;
  shift: string;
  dayOrder: number;
  hour: number;
  paperCode: string;
  paperTitle: string;
  paperType: string;
  staffName: string;
}

// Set your fixed staff ID here
const FIXED_STAFF_ID = 'BHC-STE-00087'; // Replace with actual staff ID

const initialState: StaffTimetableState = {
  courses: [],
  staff: [],
  departments: [],
  loading: false,
  error: null,
  selectedStaff: null,
  staffTimetable: [],
  fixedStaffId: FIXED_STAFF_ID,
};

const API_BASE_URL = 'http://117.232.64.75/api/';

// Async thunks for API calls
export const fetchStaffTimetableData = createAsyncThunk(
  'staffTimetable/fetchData',
  async (_, { rejectWithValue }) => {
    try {
      const [coursesResponse, staffResponse, departmentsResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/admin/course_master`),
        axios.get(`${API_BASE_URL}/staff`),
        axios.get(`${API_BASE_URL}/admin/departments`),
      ]);

      return {
        courses: coursesResponse.data.courses || coursesResponse.data.data || [],
        staff: staffResponse.data.staff || staffResponse.data.data || [],
        departments: departmentsResponse.data.departments || departmentsResponse.data.data || [],
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch data');
    }
  }
);

// Helper function to generate staff timetable
const generateStaffTimetable = (
  departments: Department[], 
  staffId: string | null, 
  fixedStaffId: string
): StaffClassSchedule[] => {
  const staffSchedule: StaffClassSchedule[] = [];
  
  // Use fixed staff ID if no staff is explicitly selected, otherwise use selected staff
  const targetStaffId = staffId || fixedStaffId;
  
  if (!targetStaffId) {
    return staffSchedule;
  }

  departments.forEach(dept => {
    dept.programs.forEach(program => {
      program.years.forEach(year => {
        year.sections.forEach(section => {
          section.TimeTable.forEach(day => {
            day.hours.forEach(hour => {
              if (hour.staffid === targetStaffId) {
                staffSchedule.push({
                  department: dept.department_name,
                  program: program.program_name,
                  year: year.year,
                  section: section.section_name,
                  shift: section.section_shift,
                  dayOrder: day.dayOrder,
                  hour: hour.hour,
                  paperCode: hour.paperCode,
                  paperTitle: hour.paperTitle,
                  paperType: hour.paperType,
                  staffName: hour.staffName
                });
              }
            });
          });
        });
      });
    });
  });

  // Sort by day order and hour
  return staffSchedule.sort((a, b) => {
    if (a.dayOrder !== b.dayOrder) {
      return a.dayOrder - b.dayOrder;
    }
    return a.hour - b.hour;
  });
};

const staffTimetableSlice = createSlice({
  name: 'staffTimetable',
  initialState,
  reducers: {
    setSelectedStaff: (state, action: PayloadAction<Staff | null>) => {
      state.selectedStaff = action.payload;
      // Generate timetable for selected staff or fall back to fixed staff ID
      const targetStaffId = action.payload?.staffid || state.fixedStaffId;
      state.staffTimetable = generateStaffTimetable(state.departments, targetStaffId, state.fixedStaffId);
    },
    clearSelectedStaff: (state) => {
      state.selectedStaff = null;
      // When clearing selection, show timetable for fixed staff ID
      state.staffTimetable = generateStaffTimetable(state.departments, null, state.fixedStaffId);
    },
    setFixedStaffId: (state, action: PayloadAction<string>) => {
      state.fixedStaffId = action.payload;
      // Regenerate timetable with new fixed staff ID
      const targetStaffId = state.selectedStaff?.staffid || action.payload;
      state.staffTimetable = generateStaffTimetable(state.departments, targetStaffId, action.payload);
    },
    clearError: (state) => {
      state.error = null;
    },
    // Action to manually refresh the timetable
    refreshStaffTimetable: (state) => {
      const targetStaffId = state.selectedStaff?.staffid || state.fixedStaffId;
      state.staffTimetable = generateStaffTimetable(state.departments, targetStaffId, state.fixedStaffId);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch timetable data
      .addCase(fetchStaffTimetableData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStaffTimetableData.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload.courses;
        state.staff = action.payload.staff;
        state.departments = action.payload.departments;
        state.error = null;
        
        // Auto-generate timetable for fixed staff ID on data load
        const targetStaffId = state.selectedStaff?.staffid || state.fixedStaffId;
        state.staffTimetable = generateStaffTimetable(
          state.departments, 
          targetStaffId, 
          state.fixedStaffId
        );
      })
      .addCase(fetchStaffTimetableData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setSelectedStaff,
  clearSelectedStaff,
  setFixedStaffId,
  clearError,
  refreshStaffTimetable,
} = staffTimetableSlice.actions;

// Selectors
export const selectCourses = (state: { staffTimetable: StaffTimetableState }) => state.staffTimetable.courses;
export const selectStaff = (state: { staffTimetable: StaffTimetableState }) => state.staffTimetable.staff;
export const selectDepartments = (state: { staffTimetable: StaffTimetableState }) => state.staffTimetable.departments;
export const selectLoading = (state: { staffTimetable: StaffTimetableState }) => state.staffTimetable.loading;
export const selectError = (state: { staffTimetable: StaffTimetableState }) => state.staffTimetable.error;
export const selectSelectedStaff = (state: { staffTimetable: StaffTimetableState }) => state.staffTimetable.selectedStaff;
export const selectStaffTimetable = (state: { staffTimetable: StaffTimetableState }) => state.staffTimetable.staffTimetable;
export const selectFixedStaffId = (state: { staffTimetable: StaffTimetableState }) => state.staffTimetable.fixedStaffId;

// Selector to get the currently active staff (selected or fixed)
export const selectActiveStaff = (state: { staffTimetable: StaffTimetableState }) => {
  const { selectedStaff, fixedStaffId, staff } = state.staffTimetable;
  if (selectedStaff) {
    return selectedStaff;
  }
  // Return the fixed staff member object if available
  return staff.find(s => s.staffid === fixedStaffId) || null;
};

// Selector to get staff member by ID
export const selectStaffById = (staffId: string) => (state: { staffTimetable: StaffTimetableState }) => {
  return state.staffTimetable.staff.find(staff => staff.staffid === staffId);
};

// Complex selector for timetable grid (X-axis: hours, Y-axis: day orders)
export const selectStaffTimetableGrid = (state: { staffTimetable: StaffTimetableState }) => {
  const { staffTimetable } = state.staffTimetable;
  
  if (!staffTimetable || staffTimetable.length === 0) {
    return null;
  }

  // Get unique day orders and hours
  const dayOrders = [...new Set(staffTimetable.map(item => item.dayOrder))].sort();
  const hours = [...new Set(staffTimetable.map(item => item.hour))].sort();

  // Create grid structure
  const grid: { [dayOrder: number]: { [hour: number]: StaffClassSchedule[] } } = {};

  // Initialize grid
  dayOrders.forEach(dayOrder => {
    grid[dayOrder] = {};
    hours.forEach(hour => {
      grid[dayOrder][hour] = [];
    });
  });

  // Fill grid with classes
  staffTimetable.forEach(classItem => {
    if (grid[classItem.dayOrder] && grid[classItem.dayOrder][classItem.hour]) {
      grid[classItem.dayOrder][classItem.hour].push(classItem);
    }
  });

  return {
    grid,
    dayOrders,
    hours
  };
};

// Selector for timetable statistics
export const selectTimetableStats = (state: { staffTimetable: StaffTimetableState }) => {
  const { staffTimetable } = state.staffTimetable;
  
  if (!staffTimetable || staffTimetable.length === 0) {
    return {
      totalClasses: 0,
      totalPrograms: 0,
      totalDepartments: 0,
      totalSections: 0,
      daysWithClasses: 0,
    };
  }

  const uniquePrograms = new Set(staffTimetable.map(item => item.program));
  const uniqueDepartments = new Set(staffTimetable.map(item => item.department));
  const uniqueSections = new Set(staffTimetable.map(item => `${item.section}-${item.shift}`));
  const uniqueDays = new Set(staffTimetable.map(item => item.dayOrder));

  return {
    totalClasses: staffTimetable.length,
    totalPrograms: uniquePrograms.size,
    totalDepartments: uniqueDepartments.size,
    totalSections: uniqueSections.size,
    daysWithClasses: uniqueDays.size,
  };
};

// Selector for classes grouped by day
export const selectClassesByDay = (state: { staffTimetable: StaffTimetableState }) => {
  const { staffTimetable } = state.staffTimetable;
  
  if (!staffTimetable || staffTimetable.length === 0) {
    return {};
  }

  const classesByDay: { [dayOrder: number]: StaffClassSchedule[] } = {};

  staffTimetable.forEach(classItem => {
    if (!classesByDay[classItem.dayOrder]) {
      classesByDay[classItem.dayOrder] = [];
    }
    classesByDay[classItem.dayOrder].push(classItem);
  });

  // Sort classes within each day by hour
  Object.keys(classesByDay).forEach(dayOrder => {
    classesByDay[Number(dayOrder)].sort((a, b) => a.hour - b.hour);
  });

  return classesByDay;
};

// Selector for today's classes (based on current day order)
export const selectTodaysClasses = (currentDayOrder: number) => (state: { staffTimetable: StaffTimetableState }) => {
  const { staffTimetable } = state.staffTimetable;
  
  if (!staffTimetable || staffTimetable.length === 0) {
    return [];
  }

  return staffTimetable
    .filter(classItem => classItem.dayOrder === currentDayOrder)
    .sort((a, b) => a.hour - b.hour);
};

export default staffTimetableSlice.reducer;
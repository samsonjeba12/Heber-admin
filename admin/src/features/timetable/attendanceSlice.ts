// features/attendance/attendanceSlice.ts
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';

export interface Student {
  _id: number;
  name: string;
  roll_no: number;
  batch: string;
}

export interface ClassData {
  programme: string;
  year: number;
  section: string;
  total_students: number;
  students: Student[];
}

export interface AttendanceState {
  classData: ClassData | null;
  loading: boolean;
  error: string | null;
  selectedDate: string;
  selectedDayOrder: number;
  selectedHour: number;
  attendanceRecords: { [key: string]: 'present' | 'absent' | 'late'};
}

const initialState: AttendanceState = {
  classData: null,
  loading: false,
  error: null,
  selectedDate: new Date().toISOString().split('T')[0],
  selectedDayOrder: 1,
  selectedHour: 1,
  attendanceRecords: {},
};

// Async thunk to fetch class data
export const fetchClassData = createAsyncThunk(
  'attendance/fetchClassData',
  async ({ programme, year, section }: { programme: string; year: number; section: string }) => {
    const response = await fetch(
      `http://117.232.64.75/api/students/attendance/class/${programme}/${year}/${section}`
    );
    if (!response.ok) {
      throw new Error('Failed to fetch class data');
    }
    return response.json();
  }
);

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    setSelectedDate: (state, action: PayloadAction<string>) => {
      state.selectedDate = action.payload;
    },
    setSelectedDayOrder: (state, action: PayloadAction<number>) => {
      state.selectedDayOrder = action.payload;
    },
    setSelectedHour: (state, action: PayloadAction<number>) => {
      state.selectedHour = action.payload;
    },
    setAttendanceRecord: (state, action: PayloadAction<{ roll_no: string; status: 'present' | 'absent' | 'late'  }>) => {
      state.attendanceRecords[action.payload.roll_no] = action.payload.status;
    },
    setAllAttendance: (state, action: PayloadAction<'present' | 'absent' | 'late'>) => {
      if (state.classData) {
        state.classData.students.forEach(student => {
          state.attendanceRecords[student.roll_no] = action.payload;
        });
      }
    },
    resetAttendance: (state) => {
      state.attendanceRecords = {};
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClassData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClassData.fulfilled, (state, action) => {
        state.loading = false;
        state.classData = action.payload.data;
        // Initialize all students as present by default
        state.attendanceRecords = {};
        action.payload.data.students.forEach((student: { roll_no: string | number; }) => {
          state.attendanceRecords[student.roll_no] = 'present';
        });
      })
      .addCase(fetchClassData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch class data';
      });
  },
});

export const {
  setSelectedDate,
  setSelectedDayOrder,
  setSelectedHour,
  setAttendanceRecord,
  setAllAttendance,
  resetAttendance,
  clearError,
} = attendanceSlice.actions;

export const selectClassData = (state: { attendance: AttendanceState }) => state.attendance.classData;
export const selectLoading = (state: { attendance: AttendanceState }) => state.attendance.loading;
export const selectError = (state: { attendance: AttendanceState }) => state.attendance.error;
export const selectSelectedDate = (state: { attendance: AttendanceState }) => state.attendance.selectedDate;
export const selectSelectedDayOrder = (state: { attendance: AttendanceState }) => state.attendance.selectedDayOrder;
export const selectSelectedHour = (state: { attendance: AttendanceState }) => state.attendance.selectedHour;
export const selectAttendanceRecords = (state: { attendance: AttendanceState }) => state.attendance.attendanceRecords;

export default attendanceSlice.reducer;
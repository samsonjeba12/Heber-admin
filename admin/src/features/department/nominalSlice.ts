/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

// Types
export interface PersonalInfo {
  dob: string;
  gender: string;
  blood_group: string;
  nationality: string;
  religion: string;
  community: string;
  caste: string;
  denom: string;
  denom_group: string;
  diocese: string;
  aadhar: string;
  passport_number: string;
  epic_voter_no: string;
  first_graduation: boolean;
  physically_challenged: boolean;
  disability_type: string;
  disability_percent: string;
  mother_tongue: string;
  family: {
    ex_service: boolean;
    ex_grade: string;
    father: {
      name: string;
      occupation: string;
      mobile_no: string;
      email: string;
      income: number;
    };
    mother: {
      name: string;
      occupation: string;
      mobile_no: string;
      email: string;
      income: number;
    };
    guardian: {
      name: string;
      relationship: string;
      mobile_no: string | null;
      email: string;
    };
  };
}

export interface ContactInfo {
  student_email: string;
  mobile_no: number;
  alternate_mobile_no: number | null;
  address: {
    communication: {
      address_line1: string;
      address_line2: string;
      city: string;
      state: string;
      pincode: string;
      country: string;
    };
    permanent: {
      address_line1: string;
      address_line2: string;
      city: string;
      state: string;
      pincode: string;
      country: string;
    };
  };
}

export interface AcademicInfo {
  qualification: string;
  institution: string;
  board: string;
  year_of_passing: string | null;
  percentage: number;
  marksheet: string;
  schooling_type: string;
  study_medium: string;
  umis: string;
  emis: string;
  achievement: string[];
  schooling_address: {
    address_type: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
}

export interface CurrentAcademic {
  degree_type: string;
  degree_name: string;
  department: string | null;
  section: string;
  part_one: string;
  part_five: string;
  umis: string;
  semesters: any[];
  extra_curricular: any[];
}

export interface Student {
  _id: string;
  name: string;
  roll_no: number;
  application_no: number;
  college_id: string;
  stream: string;
  shift: string;
  admission_number: number;
  admission_date: string;
  batch: string;
  photo: string;
  personal_info: PersonalInfo;
  contact: ContactInfo;
  academic_info: AcademicInfo[];
  current_academic: CurrentAcademic;
  disciplinary: any[];
  remarks: string;
  change_date: string | null;
  registration_date: string;
  left_date: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface StudentsResponse {
  success: boolean;
  data: Student[];
}

interface NominalState {
  students: Student[];
  loading: boolean;
  error: string | null;
  filteredData: Student[];
}

const initialState: NominalState = {
  students: [],
  loading: false,
  error: null,
  filteredData: [],
};

// Async thunk for fetching students
export const fetchStudents = createAsyncThunk(
  'nominal/fetchStudents',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get<StudentsResponse>('http://117.232.64.75/api/students');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch students'
      );
    }
  }
);

const nominalSlice = createSlice({
  name: 'nominal',
  initialState,
  reducers: {
    setFilteredData: (state, action: PayloadAction<Student[]>) => {
      state.filteredData = action.payload;
    },
    filterByDepartment: (state, action: PayloadAction<string>) => {
      const department = action.payload.toLowerCase();
      if (department === '') {
        state.filteredData = state.students;
      } else {
        state.filteredData = state.students.filter(student =>
          student.current_academic.department?.toLowerCase().includes(department)
        );
      }
    },
    filterByProgram: (state, action: PayloadAction<string>) => {
      const program = action.payload.toLowerCase();
      if (program === '') {
        state.filteredData = state.students;
      } else {
        state.filteredData = state.students.filter(student =>
          student.current_academic.degree_name.toLowerCase().includes(program)
        );
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.loading = false;
        state.students = action.payload.data;
        state.filteredData = action.payload.data;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setFilteredData,
  filterByDepartment,
  filterByProgram,
  clearError,
} = nominalSlice.actions;

export default nominalSlice.reducer;
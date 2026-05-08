import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

interface User {
  staffId: string;
  email: string;
  salute: string;
  staffname: string;
  role: 'admin' | 'hod' | 'staff';
  department?: string;
  department_code?: string;
  password: string;
  stream: string;
  staffType: string;
  designation: string;
  photo: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

// Mock user database
const mockUsers: User[] = [
  {
    staffId: 'ADM001',
    email: 'admin@bhc.edu.in',
    salute: 'Dr.',
    staffname: 'John Admin',
    role: 'admin',
    department: 'Administration',
    password: 'heberAdmin',
    department_code: 'CS',
    stream: 'Management',
    staffType: 'Teaching',
    designation: 'System Administrator',
    photo: 'https://media.tenor.com/4n4cErvEq_sAAAAe/yapapa-cat.png'
  },
];

// Create async thunk
export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const user = mockUsers.find(u => u.email === email);

      if (user && user.password === password) {
        // Store in localStorage
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('token', 'mock-jwt-token');
        return user;
      } else {
        return rejectWithValue('Invalid email or password');
      }
    } catch{
      return rejectWithValue('An error occurred during login');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.error = null;
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    },
    initializeAuth: (state) => {
      const userData = localStorage.getItem('user');
      if (userData) {
        try {
          const user = JSON.parse(userData);
          state.isAuthenticated = true;
          state.user = user;
        } catch (error) {
          console.error('Error parsing user data:', error);
          localStorage.removeItem('user');
          localStorage.removeItem('token');
        }
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.error = action.payload as string;
      });
  },
});

export const { logout, initializeAuth, clearError } = authSlice.actions;
export default authSlice.reducer;
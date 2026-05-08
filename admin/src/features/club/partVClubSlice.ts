import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

export interface Incharge {
  staff_id: string;
  position_number: string;
  _id?: string;
}

export interface PartVClub {
  _id: string;
  club_name: string;
  club_code: string;
  incharges: Incharge[];
  createdAt?: string;
  updatedAt?: string;
}

interface PartVClubState {
  clubs: PartVClub[];
  selectedClub: PartVClub | null;
  loading: boolean;
  error: string | null;
}

const initialState: PartVClubState = {
  clubs: [],
  selectedClub: null,
  loading: false,
  error: null,
};

const API_BASE_URL = 'http://117.232.64.75/api/admin/part-v-club'; // Adjust as needed

// Async Thunks
export const fetchClubs = createAsyncThunk(
  'partVClubs/fetchAll',
  async () => {
    const response = await axios.get(API_BASE_URL);
    return response.data;
  }
);

export const fetchClubById = createAsyncThunk(
  'partVClubs/fetchById',
  async (id: string) => {
    const response = await axios.get(`${API_BASE_URL}/${id}`);
    return response.data;
  }
);

export const createClub = createAsyncThunk(
  'partVClubs/create',
  async (clubData: Omit<PartVClub, '_id' | 'createdAt' | 'updatedAt'>) => {
    const response = await axios.post(API_BASE_URL, clubData);
    return response.data.data;
  }
);

export const updateClub = createAsyncThunk(
  'partVClubs/update',
  async ({ id, data }: { id: string; data: Partial<PartVClub> }) => {
    const response = await axios.put(`${API_BASE_URL}/${id}`, data);
    return response.data.data;
  }
);

export const deleteClub = createAsyncThunk(
  'partVClubs/delete',
  async (id: string) => {
    await axios.delete(`${API_BASE_URL}/${id}`);
    return id;
  }
);

const partVClubSlice = createSlice({
  name: 'partVClubs',
  initialState,
  reducers: {
    setSelectedClub: (state, action: PayloadAction<PartVClub | null>) => {
      state.selectedClub = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all clubs
      .addCase(fetchClubs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClubs.fulfilled, (state, action) => {
        state.loading = false;
        state.clubs = action.payload;
      })
      .addCase(fetchClubs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch clubs';
      })
      
      // Create club
      .addCase(createClub.fulfilled, (state, action) => {
        state.clubs.unshift(action.payload);
      })
      
      // Update club
      .addCase(updateClub.fulfilled, (state, action) => {
        const index = state.clubs.findIndex(club => club._id === action.payload._id);
        if (index !== -1) {
          state.clubs[index] = action.payload;
        }
        if (state.selectedClub?._id === action.payload._id) {
          state.selectedClub = action.payload;
        }
      })
      
      // Delete club
      .addCase(deleteClub.fulfilled, (state, action) => {
        state.clubs = state.clubs.filter(club => club._id !== action.payload);
        if (state.selectedClub?._id === action.payload) {
          state.selectedClub = null;
        }
      });
  },
});

export const { setSelectedClub, clearError } = partVClubSlice.actions;
export default partVClubSlice.reducer;
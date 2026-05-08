/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { Staff, StaffAllocation, AvailableDate } from '@/types/ExamSchedule';

interface ExamScheduleState {
  staffData: Staff[];
  availableDates: AvailableDate[];
  allocationResult: StaffAllocation[];
  selectedStaff: string[];
  isLoading: boolean;
  error: string;
  activeTab: string;
  staffDataLoaded: boolean;
}

// Storage cache and debouncing
const storageCache = new Map<string, any>();
const debouncedSaves = new Map<string, NodeJS.Timeout>();

const STORAGE_KEYS = {
  STAFF_DATA: 'exam_schedule_staff_data',
  AVAILABLE_DATES: 'exam_schedule_available_dates',
  ALLOCATION_RESULT: 'exam_schedule_allocation_result',
} as const;

// Optimized localStorage functions
const loadFromLocalStorage = <T>(key: string, defaultValue: T): T => {
  if (storageCache.has(key)) {
    return storageCache.get(key);
  }

  try {
    const item = localStorage.getItem(key);
    const value = item ? JSON.parse(item) : defaultValue;
    storageCache.set(key, value);
    return value;
  } catch (error) {
    console.error(`Error loading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

const debouncedSaveToLocalStorage = (key: string, data: any, delay = 500) => {
  storageCache.set(key, data);

  if (debouncedSaves.has(key)) {
    clearTimeout(debouncedSaves.get(key));
  }

  const timeout = setTimeout(() => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      debouncedSaves.delete(key);
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error);
    }
  }, delay);

  debouncedSaves.set(key, timeout);
};

// Async thunks for loading data
export const loadStaffData = createAsyncThunk(
  'examSchedule/loadStaffData',
  async (): Promise<Staff[]> => {
    return new Promise((resolve) => {
      // Use setTimeout to prevent blocking the main thread
      setTimeout(() => {
        try {
          const data = loadFromLocalStorage(STORAGE_KEYS.STAFF_DATA, []);
          resolve(data);
        } catch (error) {
          console.error('Error loading staff data:', error);
          resolve([]);
        }
      }, 50); // Small delay to prevent UI blocking
    });
  }
);

export const loadAvailableDates = createAsyncThunk(
  'examSchedule/loadAvailableDates',
  async (): Promise<AvailableDate[]> => {
    return loadFromLocalStorage(STORAGE_KEYS.AVAILABLE_DATES, []);
  }
);

export const loadAllocationResult = createAsyncThunk(
  'examSchedule/loadAllocationResult',
  async (): Promise<StaffAllocation[]> => {
    return loadFromLocalStorage(STORAGE_KEYS.ALLOCATION_RESULT, []);
  }
);

const initialState: ExamScheduleState = {
  staffData: [],
  availableDates: [],
  allocationResult: [],
  selectedStaff: [],
  isLoading: false,
  error: '',
  activeTab: 'allocation',
  staffDataLoaded: false,
};

const examScheduleSlice = createSlice({
  name: 'examSchedule',
  initialState,
  reducers: {
    setStaffData: (state, action: PayloadAction<Staff[]>) => {
      state.staffData = action.payload;
      state.staffDataLoaded = true;
      debouncedSaveToLocalStorage(STORAGE_KEYS.STAFF_DATA, action.payload);
    },
    setAvailableDates: (state, action: PayloadAction<AvailableDate[]>) => {
      state.availableDates = action.payload;
      debouncedSaveToLocalStorage(STORAGE_KEYS.AVAILABLE_DATES, action.payload);
    },
    setAllocationResult: (state, action: PayloadAction<StaffAllocation[]>) => {
      state.allocationResult = action.payload;
      debouncedSaveToLocalStorage(STORAGE_KEYS.ALLOCATION_RESULT, action.payload);
    },
    setSelectedStaff: (state, action: PayloadAction<string[]>) => {
      state.selectedStaff = action.payload;
    },
    setIsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
    setActiveTab: (state, action: PayloadAction<string>) => {
      state.activeTab = action.payload;
    },
    updateStaffProperty: <K extends keyof Staff>(
      state: ExamScheduleState,
      action: PayloadAction<{ staffId: string; property: K; value: Staff[K] }>
    ) => {
      const { staffId, property, value } = action.payload;
      const staff = state.staffData.find(s => s._id === staffId);
      if (staff) {
        (staff[property] as Staff[K]) = value;
        debouncedSaveToLocalStorage(STORAGE_KEYS.STAFF_DATA, state.staffData, 1000);
      }
    },
    removeStaff: (state, action: PayloadAction<string>) => {
      state.staffData = state.staffData.filter(staff => staff._id !== action.payload);
      state.selectedStaff = state.selectedStaff.filter(id => id !== action.payload);
      debouncedSaveToLocalStorage(STORAGE_KEYS.STAFF_DATA, state.staffData);
    },
    clearSelection: (state) => {
      state.selectedStaff = [];
    },
    batchUpdateStaffProperties: (
      state,
      action: PayloadAction<Array<{ staffId: string; property: keyof Staff; value: any }>>
    ) => {
      action.payload.forEach(({ staffId, property, value }) => {
        const staff = state.staffData.find(s => s._id === staffId);
        if (staff) {
          (staff[property] as any) = value;
        }
      });
      debouncedSaveToLocalStorage(STORAGE_KEYS.STAFF_DATA, state.staffData);
    },
    clearPendingSaves: () => {
      debouncedSaves.forEach((timeout) => clearTimeout(timeout));
      debouncedSaves.clear();
    },
    addStaff: (state, action: PayloadAction<any>) => {
      state.staffData.push(action.payload);
      debouncedSaveToLocalStorage(STORAGE_KEYS.STAFF_DATA, state.staffData);
    },
    removeSelectedStaff: (state) => {
      state.staffData = state.staffData.filter(staff => !state.selectedStaff.includes(staff._id));
      state.selectedStaff = [];
      debouncedSaveToLocalStorage(STORAGE_KEYS.STAFF_DATA, state.staffData);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadStaffData.pending, (state) => {
        state.isLoading = true;
        state.error = '';
      })
      .addCase(loadStaffData.fulfilled, (state, action) => {
        state.staffData = action.payload;
        state.isLoading = false;
        state.staffDataLoaded = true;
        state.error = '';
      })
      .addCase(loadStaffData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to load staff data';
        state.staffDataLoaded = false;
      })
      .addCase(loadAvailableDates.fulfilled, (state, action) => {
        state.availableDates = action.payload;
      })
      .addCase(loadAllocationResult.fulfilled, (state, action) => {
        state.allocationResult = action.payload;
      });
  },
});

export const {
  setStaffData,
  setAvailableDates,
  setAllocationResult,
  setSelectedStaff,
  setIsLoading,
  setError,
  setActiveTab,
  updateStaffProperty,
  removeStaff,
  clearSelection,
  batchUpdateStaffProperties,
  clearPendingSaves,
  addStaff,
  removeSelectedStaff,
} = examScheduleSlice.actions;

export default examScheduleSlice.reducer;
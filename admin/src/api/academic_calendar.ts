/* eslint-disable @typescript-eslint/no-explicit-any */
// api/academic_calendar.ts
import axios from 'axios';
import type {
  AcademicCalendar,
  CreateCalendarRequest,
  AddItemRequest,
  UpdateItemRequest, 
  AcademicCalendarResponse,
  AcademicCalendarsResponse,
  FullAcademicCalendarResponse
} from '@/types/Calander';

const BASE_URL = 'http://117.232.64.75/api/academic_calendar';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Academic Calendar CRUD
export const academicCalendarApi = {
  // Get all academic calendars
  getAcademicCalendar: async (): Promise<AcademicCalendarsResponse> => {
    const response = await api.get('/');
    return response.data;
  },

  // Get academic calendar by year
  getAcademicCalendarByYear: async (academicYear: string): Promise<{ data: FullAcademicCalendarResponse }> => {
    const response = await api.get(`/year/${academicYear}`);
    return response.data;
  },

  // Create academic calendar
  createAcademicCalendar: async (calendarData: CreateCalendarRequest): Promise<AcademicCalendarResponse> => {
    const response = await api.post('/', calendarData);
    return response.data;
  },

  // Update academic calendar
  updateAcademicCalendar: async (id: string, updates: Partial<CreateCalendarRequest>): Promise<AcademicCalendarResponse> => {
    const response = await api.put(`/${id}`, updates);
    return response.data;
  },

  // Delete academic calendar
  deleteAcademicCalendar: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete(`/${id}`);
    return response.data;
  },

  // Calendar Items CRUD
  addCalendarItem: async (academicYear: string, itemData: AddItemRequest): Promise<AcademicCalendarResponse> => {
    const response = await api.post(`/${academicYear}/items`, itemData);
    return response.data;
  },

  // Update calendar item
  updateCalendarItem: async (
    academicYear: string,
    itemId: string,
    data: UpdateItemRequest
  ): Promise<AcademicCalendarResponse> => {
    const response = await api.put(`/${academicYear}/items/${itemId}`, data);
    return response.data;
  },

  // Delete calendar item
  deleteCalendarItem: async (
    academicYear: string,
    itemId: string,
    type: 'event' | 'holiday' | 'examination',
    semesterId: string,
    monthName: string
  ): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete(`/${academicYear}/items/${itemId}`, {
      data: {
        type,
        semesterId,
        monthName
      }
    });
    return response.data;
  },

  // Query operations
  getCalendarItemsByDate: async (date: string): Promise<{ success: boolean; data: any[] }> => {
    const response = await api.get(`/date/${date}`);
    return response.data;
  },

  getCalendarItemsByMonth: async (year: string, month: string): Promise<{ success: boolean; data: any[] }> => {
    const response = await api.get(`/month/${year}/${month}`);
    return response.data;
  },

  getUpcomingEvents: async (limit?: number): Promise<{ success: boolean; data: any[] }> => {
    const url = limit ? `/upcoming/${limit}` : '/upcoming';
    const response = await api.get(url);
    return response.data;
  },

  getCalendarStats: async (academicYear: string): Promise<{ success: boolean; data: any }> => {
    const response = await api.get(`/stats/${academicYear}`);
    return response.data;
  },

  // Additional utility methods
  getCalendarYears: async (): Promise<string[]> => {
    const response = await api.get('/');
    const calendars: AcademicCalendar[] = response.data.data || [];
    return calendars.map(calendar => calendar.academicYear);
  },

  // Check if calendar exists for year
  checkCalendarExists: async (academicYear: string): Promise<boolean> => {
    try {
      await api.get(`/year/${academicYear}`);
      return true;
    } catch {
      return false;
    }
  }

};

// Add request interceptor for error handling
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);

    // Handle specific error cases
    if (error.response?.status === 404) {
      console.error('Resource not found');
    } else if (error.response?.status === 401) {
      console.error('Unauthorized access');
      // Redirect to login or refresh token
    } else if (error.response?.status === 500) {
      console.error('Server error');
    }

    return Promise.reject(error);
  }
);

export default academicCalendarApi;
// types/academicCalendar.ts
export interface Holiday {
  _id: string;
  date: string;
  name: string;
  description: string;
  type?: string;
  endDate?: string;
}

export interface Event {
  _id: string;
  date: string;
  endDate?: string;
  name: string;
  description: string;
  eventType: 'academic' | 'sports' | 'career' | 'cultural' | 'training' | 'orientation' | 'spiritual' | 'awareness' | 'meeting' | 'research' | 'innovation' | 'leadership' | 'celebration' | 'administrative';
  eventFor: 'students' | 'staff' | 'common';
}

export interface Examination {
  _id?: string;
  period: string;
  startDate: string;
  endDate: string;
  workingDays: number;
  type: 'internal' | 'end_semester' | 'practical';
}

export interface Examinations {
  internal1: Examination;
  internal2: Examination;
  endSemester: Examination;
  practicals: Examination;
}

export interface Month {
  _id: string;
  name: string;
  workingDays: number;
  holidays: {
    college_holidays: Holiday[];
    national_holidays: Holiday[];
  };
  events: Event[];
}

export interface Attendance {
  minimumPercentage: number;
  calculationBasis: 'working_days' | 'total_days';
}

export interface Semester {
  _id: string;
  semesterId: string;
  name: string;
  startDate: string;
  endDate: string;
  totalWorkingDays: number;
  attendance: Attendance;
  examinations: Examinations;
  months: Month[];
}

export interface AcademicCalendar {
  _id: string;
  academicYear: string;
  academicStartDate: string;
  academicEndDate: string;
  semesters: Semester[];
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}

export interface CalendarFilters {
  eventType: string;
  eventFor: string;
  dateRange: {
    from: Date | undefined;
    to: Date | undefined;
  };
  showHolidays: boolean;
  showEvents: boolean;
  showExaminations: boolean;
}

// Response types for API calls
export interface AcademicCalendarResponse {
  success: boolean;
  message: string;
  data: AcademicCalendar;
}

export interface AcademicCalendarsResponse {
  success: boolean;
  message: string;
  data: AcademicCalendar[];
}

export interface CalendarStatistics {
  totalSemesters: number;
  totalMonths: number;
  totalWorkingDays: number;
  totalEvents: number;
  totalHolidays: number;
  semesterBreakdown: SemesterBreakdown[];
}

export interface SemesterBreakdown {
  name: string;
  semesterId: string;
  months: number;
  events: number;
  holidays: number;
  workingDays: number;
  attendance: Attendance;
}

export interface CalendarAnalytics {
  eventsByType: { [key: string]: number };
  holidaysByType: {
    college_holidays: number;
    national_holidays: number;
  };
  examinationsByType: {
    internal1: number;
    internal2: number;
    endSemester: number;
    practicals: number;
  };
}

export interface FullAcademicCalendarResponse extends AcademicCalendar {
  statistics: CalendarStatistics;
  analytics: CalendarAnalytics;
}

// Request types for API calls
export interface CreateCalendarRequest {
  academicYear: string;
  academicStartDate: string;
  academicEndDate: string;
  semesters: SemesterRequest[];
}

export interface SemesterRequest {
  semesterId: string;
  name: string;
  startDate: string;
  endDate: string;
  totalWorkingDays: number;
  attendance: AttendanceRequest;
  examinations: ExaminationsRequest;
  months: MonthRequest[];
}

export interface AttendanceRequest {
  minimumPercentage: number;
  calculationBasis: 'working_days' | 'total_days';
}

export interface ExaminationsRequest {
  internal1: ExaminationRequest;
  internal2: ExaminationRequest;
  endSemester: ExaminationRequest;
  practicals: ExaminationRequest;
}

export interface MonthRequest {
  name: string;
  workingDays: number;
  holidays: HolidaysRequest;
  events: EventRequest[];
}

export interface HolidaysRequest {
  college_holidays: HolidayRequest[];
  national_holidays: HolidayRequest[];
}

export interface EventRequest {
  date: string;
  endDate?: string;
  name: string;
  description?: string;
  eventType: Event['eventType'];
  eventFor: Event['eventFor'];
}

export interface HolidayRequest {
  date: string;
  name: string;
  description?: string;
  type?: 'college_holidays' | 'national_holidays';
  endDate?: string;
}

export interface ExaminationRequest {
  period: string;
  startDate: string;
  endDate: string;
  workingDays: number;
  type: Examination['type'];
}

// Item operation types
export interface AddItemRequest {
  type: 'event' | 'holiday' | 'examination';
  itemData: EventRequest | HolidayRequest | ExaminationRequest;
  semesterId: string;
  monthName: string;
}

export interface UpdateItemRequest {
  type: 'event' | 'holiday' | 'examination';
  updates: Partial<EventRequest> | Partial<HolidayRequest> | Partial<ExaminationRequest>;
  semesterId: string;
  monthName: string;
}

export interface DeleteItemRequest {
  type: 'event' | 'holiday' | 'examination';
  semesterId: string;
  monthName: string;
}

// Filtered data types
export interface FilteredEvent {
  _id: string;
  date: string;
  endDate?: string;
  name: string;
  description: string;
  eventType: string;
  eventFor: string;
  semester: string;
  semesterId: string;
  month: string;
}

export interface FilteredHoliday {
  _id: string;
  date: string;
  name: string;
  description: string;
  type?: string;
  endDate?: string;
  semester: string;
  semesterId: string;
  month: string;
  holidayType: 'college_holidays' | 'national_holidays';
}

export interface FilteredExamination {
  _id?: string;
  period: string;
  startDate: string;
  endDate: string;
  workingDays: number;
  type: string;
  examKey: string;
  name: string;
  semester: string;
  semesterId: string;
}

export interface FilteredData {
  events: FilteredEvent[];
  holidays: FilteredHoliday[];
  examinations: FilteredExamination[];
}

// Calendar state type for Redux
export interface AcademicCalendarState {
  calendars: AcademicCalendar[];
  currentCalendar: AcademicCalendar | null;
  loading: boolean;
  error: string | null;
  filters: CalendarFilters;
  filteredData: FilteredData;
}
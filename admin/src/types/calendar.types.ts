export type EventType = 'Sports' | 'Department' | 'Staff' | 'Student' | 'Common Events';
export type HolidayType = 'National' | 'College';
export type ExamType = 'internal1' | 'internal2' | 'practical' | 'ese';
export type SemesterType = 'sem_odd' | 'sem_even';

export interface AcademicCalendar {
    _id: string;
    academicYear: string;
    sem_odd: SemesterData;
    sem_even: SemesterData;
    createdAt: Date;
    updatedAt: Date;
}

export interface SemesterData {
    startDate: string;
    endDate: string;
    exams: {
        internal1: Exam | null;
        internal2: Exam | null;
        practical: Exam | null;
        ese: Exam | null;
    };
    holidays: Holiday[];
    events: Event[];
    metadata: {
        nationalHolidays: number;
        collegeHolidays: number;
        sportsEvents: number;
        departmentEvents: number;
        staffEvents: number;
        studentEvents: number;
        commonEvents: number;
        totalWorkingDays: number;
        totalWeeks: number;
    };
}

export interface Exam {
    _id?: string;
    startDate: string;
    endDate: string;
    title: string;
    description?: string;
    remarks?: string;
    createdBy?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface Holiday {
    _id?: string;
    title: string;
    description?: string;
    remarks?: string;
    startDate: string;
    endDate: string;
    holidayType: HolidayType;
    createdBy?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface Event {
    _id?: string;
    title: string;
    description?: string;
    remarks?: string;
    startDate: string;
    endDate: string;
    eventType: EventType;
    createdBy?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface CalendarEvent {
    _id?: string;
    id: string;
    title: string;
    description?: string;
    remarks?: string;
    startDate: string;
    endDate: string;
    startTime?: string;
    endTime?: string;
    type: 'event' | 'holiday' | 'exam';
    eventType?: EventType;
    holidayType?: HolidayType;
    examType?: ExamType;
    color: string;
    allDay: boolean;
    createdAt?: Date;
    updatedAt?: Date;
    semester?: SemesterType;
    academicYear?: string;
}

export interface AddEventFormData {
    title: string;
    description: string;
    remarks?: string;
    type: 'event' | 'holiday' | 'exam';
    eventType?: EventType;
    holidayType?: HolidayType;
    examType?: ExamType;
    startDate: string;
    endDate: string;
    startTime?: string;
    endTime?: string;
    allDay: boolean;
    color: string;
    semester?: SemesterType;
}

export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}

export interface AcademicCalendarYear {
    _id: string;
    academicYear: string;
    sem_odd: SemesterDates;
    sem_even: SemesterDates;
}

export interface CalendarState {
    events: CalendarEvent[];
    selectedDate: string | null;
    currentMonth: string;
    view: 'month' | 'week' | 'day';
    loading: boolean;
    error: string | null;
    academicCalendars: AcademicCalendarYear[];
    selectedAcademicCalendar: AcademicCalendar | null;
    selectedSemester: SemesterType | null;
}

export interface SemesterDates {
    startDate: string;
    endDate: string;
}
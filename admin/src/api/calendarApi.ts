import type {
    AcademicCalendar,
    ApiResponse,
    CalendarEvent,
    Exam,
    Holiday,
    Event,
    SemesterType,
    SemesterDates
} from "@/types/calendar.types";
import axios from "axios";

const API_BASE_URL = 'http://117.232.64.75/api/academic_calendar';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const calendarApi = {
    // ==================== ACADEMIC CALENDAR METHODS ====================

    /**
     * Get all academic calendars
     */
    async getAcademicCalendars(): Promise<AcademicCalendar[]> {
        const response = await apiClient.get<ApiResponse<AcademicCalendar[]>>('/');
        return response.data.data;
    },

    /**
     * Get specific academic calendar by year
     */
    async getAcademicCalendar(academicYear: string): Promise<AcademicCalendar> {
        const response = await apiClient.get<ApiResponse<AcademicCalendar>>(`/${academicYear}`);
        return response.data.data;
    },

    /**
     * Create new academic calendar
     */
    async createAcademicCalendar(academicYear: string): Promise<AcademicCalendar> {
        const response = await apiClient.post<ApiResponse<AcademicCalendar>>('/', { academicYear });
        return response.data.data;
    },

    /**
     * Update semester dates
     */
    async updateSemesterDates(
        academicYear: string,
        semester: SemesterType,
        dates: SemesterDates
    ): Promise<AcademicCalendar> {
        const response = await apiClient.put<ApiResponse<AcademicCalendar>>(
            `/${academicYear}/${semester}/dates`,
            dates
        );
        return response.data.data;
    },

    /**
     * Delete academic calendar
     */
    async deleteAcademicCalendar(academicYear: string): Promise<void> {
        await apiClient.delete<ApiResponse<void>>(`/${academicYear}`);
    },

    // ==================== EXAM METHODS ====================

    /**
     * Add exam to academic calendar
     */
    async addExam(
        academicYear: string,
        semester: SemesterType,
        examType: string,
        examData: Omit<Exam, '_id'>
    ): Promise<AcademicCalendar> {
        const response = await apiClient.post<ApiResponse<AcademicCalendar>>(
            `/${academicYear}/${semester}/exams/${examType}`,
            examData
        );
        return response.data.data;
    },

    /**
     * Update exam in academic calendar
     */
    async updateExam(
        academicYear: string,
        semester: SemesterType,
        examType: string,
        examData: Partial<Exam>
    ): Promise<AcademicCalendar> {
        const response = await apiClient.put<ApiResponse<AcademicCalendar>>(
            `/${academicYear}/${semester}/exams/${examType}`,
            examData
        );
        return response.data.data;
    },

    /**
     * Delete exam from academic calendar
     */
    async deleteExam(
        academicYear: string,
        semester: SemesterType,
        examType: string
    ): Promise<AcademicCalendar> {
        const response = await apiClient.delete<ApiResponse<AcademicCalendar>>(
            `/${academicYear}/${semester}/exams/${examType}`
        );
        return response.data.data;
    },

    // ==================== HOLIDAY METHODS ====================

    /**
     * Add holiday to academic calendar
     */
    async addHoliday(
        academicYear: string,
        semester: SemesterType,
        holidayData: Omit<Holiday, '_id'>
    ): Promise<AcademicCalendar> {
        const response = await apiClient.post<ApiResponse<AcademicCalendar>>(
            `/${academicYear}/${semester}/holidays`,
            holidayData
        );
        return response.data.data;
    },

    /**
     * Update holiday in academic calendar
     */
    async updateHoliday(
        academicYear: string,
        semester: SemesterType,
        holidayId: string,
        holidayData: Partial<Holiday>
    ): Promise<AcademicCalendar> {
        const response = await apiClient.put<ApiResponse<AcademicCalendar>>(
            `/${academicYear}/${semester}/holidays/${holidayId}`,
            holidayData
        );
        return response.data.data;
    },

    /**
     * Delete holiday from academic calendar
     */
    async deleteHoliday(
        academicYear: string,
        semester: SemesterType,
        holidayId: string
    ): Promise<AcademicCalendar> {
        const response = await apiClient.delete<ApiResponse<AcademicCalendar>>(
            `/${academicYear}/${semester}/holidays/${holidayId}`
        );
        return response.data.data;
    },

    // ==================== EVENT METHODS ====================

    /**
     * Add event to academic calendar
     */
    async addEvent(
        academicYear: string,
        semester: SemesterType,
        eventData: Omit<Event, '_id'>
    ): Promise<AcademicCalendar> {
        const response = await apiClient.post<ApiResponse<AcademicCalendar>>(
            `/${academicYear}/${semester}/events`,
            eventData
        );
        return response.data.data;
    },

    /**
     * Update event in academic calendar
     */
    async updateEvent(
        academicYear: string,
        semester: SemesterType,
        eventId: string,
        eventData: Partial<Event>
    ): Promise<AcademicCalendar> {
        const response = await apiClient.put<ApiResponse<AcademicCalendar>>(
            `/${academicYear}/${semester}/events/${eventId}`,
            eventData
        );
        return response.data.data;
    },

    /**
     * Delete event from academic calendar
     */
    async deleteEvent(
        academicYear: string,
        semester: SemesterType,
        eventId: string
    ): Promise<AcademicCalendar> {
        const response = await apiClient.delete<ApiResponse<AcademicCalendar>>(
            `/${academicYear}/${semester}/events/${eventId}`
        );
        return response.data.data;
    },

    // ==================== CALENDAR EVENT METHODS (For Calendar View) ====================

    /**
     * Get all calendar events for a specific academic calendar and semester
     * This transforms the backend data to CalendarEvent format
     */
    async getAcademicCalendarEvents(
        academicYear: string,
        semester: SemesterType
    ): Promise<CalendarEvent[]> {
        const academicCalendar = await this.getAcademicCalendar(academicYear);
        return this.transformToCalendarEvents(academicCalendar, semester);
    },



    /**
     * Create a new calendar event
     */
    async createEvent(eventData: Omit<CalendarEvent, 'id' | '_id'> & { semester?: SemesterType; academicYear?: string }): Promise<CalendarEvent> {
        const { type, semester, academicYear, title, description, remarks, startDate, endDate, eventType, holidayType, examType } = eventData;

        if (!academicYear || !semester) {
            throw new Error('Academic year and semester are required');
        }

        const commonData = {
            title,
            description: description || '',
            remarks: remarks || '',
            startDate,
            endDate,
            createdBy: 'current-user',
        };

        let academicCalendar: AcademicCalendar;

        switch (type) {
            case 'exam':
                if (!examType) throw new Error('Exam type is required for exam events');
                academicCalendar = await this.addExam(
                    academicYear,
                    semester,
                    examType,
                    commonData
                );
                break;

            case 'holiday':
                if (!holidayType) throw new Error('Holiday type is required for holiday events');
                academicCalendar = await this.addHoliday(academicYear, semester, {
                    ...commonData,
                    holidayType,
                });
                break;

            case 'event':
                if (!eventType) throw new Error('Event type is required for events');
                academicCalendar = await this.addEvent(academicYear, semester, {
                    ...commonData,
                    eventType,
                });
                break;

            default:
                throw new Error(`Unknown event type: ${type}`);
        }

        // Return the created event in CalendarEvent format
        const createdEvents = this.transformToCalendarEvents(academicCalendar, semester);
        const newEvent = createdEvents.find(e =>
            e.title === title &&
            new Date(e.startDate).getTime() === new Date(startDate).getTime() &&
            e.type === type
        );

        if (!newEvent) {
            throw new Error('Failed to retrieve created event');
        }

        return newEvent;
    },

    /**
     * Update an existing calendar event
     */
    async updateCalendarEvent(eventId: string, eventData: Partial<CalendarEvent> & { academicYear?: string; semester?: SemesterType }): Promise<CalendarEvent> {
        const { type, originalId } = this.parseEventId(eventId);
        const { academicYear, semester, ...updateData } = eventData;

        if (!academicYear || !semester) {
            throw new Error('Academic year and semester are required for updating events');
        }

        let updatedCalendar: AcademicCalendar;

        switch (type) {
            case 'holiday':
                updatedCalendar = await this.updateHoliday(
                    academicYear,
                    semester,
                    originalId,
                    updateData
                );
                break;
            case 'event':
                updatedCalendar = await this.updateEvent(
                    academicYear,
                    semester,
                    originalId,
                    updateData
                );
                break;
            case 'exam':
                if (!updateData.examType) {
                    throw new Error('Exam type is required for updating exams');
                }
                updatedCalendar = await this.updateExam(
                    academicYear,
                    semester,
                    updateData.examType,
                    updateData
                );
                break;
            default:
                throw new Error(`Unknown event type: ${type}`);
        }

        // Return the updated event in CalendarEvent format
        const updatedEvents = this.transformToCalendarEvents(updatedCalendar, semester);
        const updatedEvent = updatedEvents.find(e => e.id === eventId);

        if (!updatedEvent) {
            throw new Error('Failed to retrieve updated event');
        }

        return updatedEvent;
    },

    /**
     * Delete a calendar event by ID
     */
    async deleteCalendarEvent(eventId: string, academicYear: string, semester: SemesterType): Promise<void> {
        const { type, originalId } = this.parseEventId(eventId);

        switch (type) {
            case 'holiday':
                await this.deleteHoliday(academicYear, semester, originalId);
                break;
            case 'event':
                await this.deleteEvent(academicYear, semester, originalId);
                break;
            case 'exam':
                await this.deleteExam(academicYear, semester, originalId as any);
                break;
            default:
                throw new Error(`Unknown event type: ${type}`);
        }
    },

    // ==================== HELPER METHODS ====================

    /**
     * Transform backend academic calendar data to CalendarEvent format
     */
    transformToCalendarEvents(academicCalendar: AcademicCalendar, semester: SemesterType): CalendarEvent[] {
        const semesterData = academicCalendar[semester];
        const events: CalendarEvent[] = [];

        // Transform exams
        Object.entries(semesterData.exams).forEach(([examType, exam]) => {
            if (exam && exam.startDate) {
                events.push({
                    id: `exam_${exam._id || examType}`,
                    _id: exam._id,
                    title: exam.title,
                    description: exam.description || '',
                    remarks: exam.remarks || '',
                    startDate: new Date(exam.startDate).toISOString(),
                    endDate: new Date(exam.endDate).toISOString(),
                    type: 'exam' as const,
                    examType: examType as 'internal1' | 'internal2' | 'practical' | 'ese',
                    color: '#dc2626',
                    allDay: true,
                    semester,
                    academicYear: academicCalendar.academicYear,
                    createdAt: exam.createdAt,
                    updatedAt: exam.updatedAt,
                });
            }
        });

        // Transform holidays
        semesterData.holidays.forEach(holiday => {
            if (holiday.startDate) {
                events.push({
                    id: `holiday_${holiday._id}`,
                    _id: holiday._id,
                    title: holiday.title,
                    description: holiday.description || '',
                    remarks: holiday.remarks || '',
                    startDate: new Date(holiday.startDate).toISOString(),
                    endDate: new Date(holiday.endDate).toISOString(),
                    type: 'holiday' as const,
                    holidayType: holiday.holidayType,
                    color: holiday.holidayType === 'National' ? '#059669' : '#d97706',
                    allDay: true,
                    semester,
                    academicYear: academicCalendar.academicYear,
                    createdAt: holiday.createdAt,
                    updatedAt: holiday.updatedAt,
                });
            }
        });

        // Transform events
        semesterData.events.forEach(event => {
            if (event.startDate) {
                events.push({
                    id: `event_${event._id}`,
                    _id: event._id,
                    title: event.title,
                    description: event.description || '',
                    remarks: event.remarks || '',
                    startDate: new Date(event.startDate).toISOString(),
                    endDate: new Date(event.endDate).toISOString(),
                    type: 'event' as const,
                    eventType: event.eventType,
                    color: this.getEventColor(event.eventType),
                    allDay: true,
                    semester,
                    academicYear: academicCalendar.academicYear,
                    createdAt: event.createdAt,
                    updatedAt: event.updatedAt,
                });
            }
        });

        return events;
    },

    /**
     * Get color for event type
     */
    getEventColor(eventType: string): string {
        const colors: Record<string, string> = {
            'Sports': '#2563eb',
            'Department': '#7c3aed',
            'Staff': '#dc2626',
            'Student': '#059669',
            'Common Events': '#d97706',
        };
        return colors[eventType] || '#6b7280';
    },

    // ==================== UTILITY METHODS ====================

    /**
     * Get current academic year based on current date
     */
    getCurrentAcademicYear(): string {
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth();
        return currentMonth >= 6 ? `${currentYear}-${currentYear + 1}` : `${currentYear - 1}-${currentYear}`;
    },

    /**
     * Get current semester based on current date
     */
    getCurrentSemester(): SemesterType {
        const currentMonth = new Date().getMonth();
        return currentMonth >= 6 ? 'sem_even' : 'sem_odd';
    },

    /**
     * Validate academic year format
     */
    isValidAcademicYear(year: string): boolean {
        return /^\d{4}-\d{4}$/.test(year);
    },

    /**
     * Extract event ID and type from calendar event ID
     */
    parseEventId(eventId: string): { type: 'exam' | 'holiday' | 'event', originalId: string } {
        if (eventId.startsWith('exam_')) {
            return { type: 'exam', originalId: eventId.replace('exam_', '') };
        } else if (eventId.startsWith('holiday_')) {
            return { type: 'holiday', originalId: eventId.replace('holiday_', '') };
        } else if (eventId.startsWith('event_')) {
            return { type: 'event', originalId: eventId.replace('event_', '') };
        }
        return { type: 'event', originalId: eventId };
    },
};

export default calendarApi;
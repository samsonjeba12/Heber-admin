/* eslint-disable @typescript-eslint/no-explicit-any */
import { calendarApi } from '@/api/calendarApi';
import type {
    CalendarEvent,
    CalendarState,
    AcademicCalendar,
    SemesterType,
    AddEventFormData,
    Exam,
    Holiday,
    Event as CalendarEventBackend,
    SemesterDates
} from '@/types/calendar.types';
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';

// Async Thunks
export const fetchAcademicCalendars = createAsyncThunk(
    'calendar/fetchAcademicCalendars',
    async (_, { rejectWithValue }) => {
        try {
            return await calendarApi.getAcademicCalendars();
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch academic calendars');
        }
    }
);

export const createAcademicCalendar = createAsyncThunk(
    'calendar/createAcademicCalendar',
    async (academicYear: string, { rejectWithValue }) => {
        try {
            return await calendarApi.createAcademicCalendar(academicYear);
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to create academic calendar');
        }
    }
);

export const updateSemesterDates = createAsyncThunk(
    'calendar/updateSemesterDates',
    async ({
        academicYear,
        semester,
        dates
    }: {
        academicYear: string;
        semester: SemesterType;
        dates: SemesterDates
    }, { rejectWithValue }) => {
        try {
            return await calendarApi.updateSemesterDates(academicYear, semester, dates);
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to update semester dates');
        }
    }
);

// NEW: Delete Academic Calendar async thunk
export const deleteAcademicCalendar = createAsyncThunk(
    'calendar/deleteAcademicCalendar',
    async (academicYear: string, { rejectWithValue }) => {
        try {
            await calendarApi.deleteAcademicCalendar(academicYear);
            return academicYear;
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete academic calendar');
        }
    }
);

export const selectAcademicCalendar = createAsyncThunk(
    'calendar/selectAcademicCalendar',
    async ({ academicYear, semester }: { academicYear: string; semester: SemesterType }, { rejectWithValue }) => {
        try {
            const academicCalendar = await calendarApi.getAcademicCalendar(academicYear);
            const events = calendarApi.transformToCalendarEvents(academicCalendar, semester);
            return { academicCalendar, events, semester };
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to load calendar events');
        }
    }
);

export const fetchEvents = createAsyncThunk(
    'calendar/fetchEvents',
    async (_, { rejectWithValue, getState }) => {
        try {
            const state = getState() as { calendar: CalendarState };
            const { selectedAcademicCalendar, selectedSemester } = state.calendar;

            if (!selectedAcademicCalendar || !selectedSemester) {
                throw new Error('No academic calendar selected');
            }

            return await calendarApi.getAcademicCalendarEvents(
                selectedAcademicCalendar.academicYear,
                selectedSemester
            );
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch events');
        }
    }
);

export const createEvent = createAsyncThunk(
    'calendar/createEvent',
    async (eventData: AddEventFormData, { rejectWithValue, getState }) => {
        try {
            const state = getState() as { calendar: CalendarState };
            const { selectedAcademicCalendar, selectedSemester } = state.calendar;

            if (!selectedAcademicCalendar || !selectedSemester) {
                throw new Error('No academic calendar selected');
            }

            return await calendarApi.createEvent({
                ...eventData,
                semester: selectedSemester,
                academicYear: selectedAcademicCalendar.academicYear
            });
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to create event');
        }
    }
);

export const updateEvent = createAsyncThunk(
    'calendar/updateEvent',
    async ({ id, eventData }: { id: string; eventData: Partial<CalendarEvent> }, { rejectWithValue }) => {
        try {
            return await calendarApi.updateCalendarEvent(id, eventData);
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to update event');
        }
    }
);

export const deleteEvent = createAsyncThunk(
    'calendar/deleteEvent',
    async (eventId: string, { rejectWithValue, getState }) => {
        try {
            const state = getState() as { calendar: CalendarState };
            const { selectedAcademicCalendar, selectedSemester } = state.calendar;

            if (!selectedAcademicCalendar || !selectedSemester) {
                throw new Error('No academic calendar selected');
            }

            const { type, originalId } = calendarApi.parseEventId(eventId);

            switch (type) {
                case 'holiday':
                    await calendarApi.deleteHoliday(
                        selectedAcademicCalendar.academicYear,
                        selectedSemester,
                        originalId
                    );
                    break;
                case 'event':
                    await calendarApi.deleteEvent(
                        selectedAcademicCalendar.academicYear,
                        selectedSemester,
                        originalId
                    );
                    break;
                case 'exam':
                    await calendarApi.deleteExam(
                        selectedAcademicCalendar.academicYear,
                        selectedSemester,
                        originalId as any
                    );
                    break;
                default:
                    throw new Error(`Unknown event type: ${type}`);
            }

            const updatedCalendar = await calendarApi.getAcademicCalendar(selectedAcademicCalendar.academicYear);
            return { updatedCalendar, eventId, semester: selectedSemester };
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete event');
        }
    }
);

export const addExamToCalendar = createAsyncThunk(
    'calendar/addExam',
    async ({
        academicYear,
        semester,
        examType,
        examData
    }: {
        academicYear: string;
        semester: SemesterType;
        examType: 'internal1' | 'internal2' | 'practical' | 'ese';
        examData: Omit<Exam, '_id'>;
    }, { rejectWithValue }) => {
        try {
            const updatedCalendar = await calendarApi.addExam(academicYear, semester, examType, examData);
            return { updatedCalendar, semester };
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to add exam');
        }
    }
);

export const addHolidayToCalendar = createAsyncThunk(
    'calendar/addHoliday',
    async ({
        academicYear,
        semester,
        holidayData
    }: {
        academicYear: string;
        semester: SemesterType;
        holidayData: Omit<Holiday, '_id'>;
    }, { rejectWithValue }) => {
        try {
            const updatedCalendar = await calendarApi.addHoliday(academicYear, semester, holidayData);
            return { updatedCalendar, semester };
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to add holiday');
        }
    }
);

export const addEventToCalendar = createAsyncThunk(
    'calendar/addEvent',
    async ({
        academicYear,
        semester,
        eventData
    }: {
        academicYear: string;
        semester: SemesterType;
        eventData: Omit<CalendarEventBackend, '_id'>;
    }, { rejectWithValue }) => {
        try {
            const updatedCalendar = await calendarApi.addEvent(academicYear, semester, eventData);
            return { updatedCalendar, semester };
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to add event');
        }
    }
);

export const updateExamInCalendar = createAsyncThunk(
    'calendar/updateExam',
    async ({
        academicYear,
        semester,
        examType,
        examData
    }: {
        academicYear: string;
        semester: SemesterType;
        examType: 'internal1' | 'internal2' | 'practical' | 'ese';
        examData: Partial<Exam>;
    }, { rejectWithValue }) => {
        try {
            const updatedCalendar = await calendarApi.updateExam(academicYear, semester, examType, examData);
            return { updatedCalendar, semester };
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to update exam');
        }
    }
);

export const updateHolidayInCalendar = createAsyncThunk(
    'calendar/updateHoliday',
    async ({
        academicYear,
        semester,
        holidayId,
        holidayData
    }: {
        academicYear: string;
        semester: SemesterType;
        holidayId: string;
        holidayData: Partial<Holiday>;
    }, { rejectWithValue }) => {
        try {
            const updatedCalendar = await calendarApi.updateHoliday(academicYear, semester, holidayId, holidayData);
            return { updatedCalendar, semester };
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to update holiday');
        }
    }
);

export const updateEventInCalendar = createAsyncThunk(
    'calendar/updateEventInCalendar',
    async ({
        academicYear,
        semester,
        eventId,
        eventData
    }: {
        academicYear: string;
        semester: SemesterType;
        eventId: string;
        eventData: Partial<CalendarEventBackend>;
    }, { rejectWithValue }) => {
        try {
            const updatedCalendar = await calendarApi.updateEvent(academicYear, semester, eventId, eventData);
            return { updatedCalendar, semester };
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to update event');
        }
    }
);

export const deleteHolidayFromCalendar = createAsyncThunk(
    'calendar/deleteHoliday',
    async ({
        academicYear,
        semester,
        holidayId
    }: {
        academicYear: string;
        semester: SemesterType;
        holidayId: string;
    }, { rejectWithValue }) => {
        try {
            const updatedCalendar = await calendarApi.deleteHoliday(academicYear, semester, holidayId);
            return { updatedCalendar, semester };
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete holiday');
        }
    }
);

export const deleteEventFromCalendar = createAsyncThunk(
    'calendar/deleteEventFromCalendar',
    async ({
        academicYear,
        semester,
        eventId
    }: {
        academicYear: string;
        semester: SemesterType;
        eventId: string;
    }, { rejectWithValue }) => {
        try {
            const updatedCalendar = await calendarApi.deleteEvent(academicYear, semester, eventId);
            return { updatedCalendar, semester };
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete event');
        }
    }
);

export const deleteExamFromCalendar = createAsyncThunk(
    'calendar/deleteExam',
    async ({
        academicYear,
        semester,
        examType
    }: {
        academicYear: string;
        semester: SemesterType;
        examType: 'internal1' | 'internal2' | 'practical' | 'ese';
    }, { rejectWithValue }) => {
        try {
            const updatedCalendar = await calendarApi.deleteExam(academicYear, semester, examType);
            return { updatedCalendar, semester };
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete exam');
        }
    }
);

const initialState: CalendarState = {
    events: [],
    selectedDate: new Date().toISOString(),
    currentMonth: new Date().toISOString(),
    view: 'month',
    loading: false,
    error: null,
    academicCalendars: [],
    selectedAcademicCalendar: null,
    selectedSemester: null,
};

const calendarSlice = createSlice({
    name: 'calendar',
    initialState,
    reducers: {
        setSelectedDate: (state, action: PayloadAction<string | null>) => {
            state.selectedDate = action.payload;
        },
        setCurrentMonth: (state, action: PayloadAction<string>) => {
            state.currentMonth = action.payload;
        },
        setView: (state, action: PayloadAction<'month' | 'week' | 'day'>) => {
            state.view = action.payload;
        },
        setSelectedSemester: (state, action: PayloadAction<SemesterType | null>) => {
            state.selectedSemester = action.payload;
        },
        setSelectedAcademicCalendar: (state, action: PayloadAction<AcademicCalendar | null>) => {
            state.selectedAcademicCalendar = action.payload;
        },
        clearSelectedCalendar: (state) => {
            state.selectedAcademicCalendar = null;
            state.selectedSemester = null;
            state.events = [];
        },
        clearError: (state) => {
            state.error = null;
        },
        updateAcademicCalendarInState: (state, action: PayloadAction<AcademicCalendar>) => {
            if (state.selectedAcademicCalendar &&
                state.selectedAcademicCalendar._id === action.payload._id) {
                state.selectedAcademicCalendar = action.payload;
            }

            const index = state.academicCalendars.findIndex(cal => cal._id === action.payload._id);
            if (index !== -1) {
                state.academicCalendars[index] = action.payload;
            }
        },
        addEventToState: (state, action: PayloadAction<CalendarEvent>) => {
            state.events.push(action.payload);
        },
        updateEventInState: (state, action: PayloadAction<CalendarEvent>) => {
            const index = state.events.findIndex(event => event.id === action.payload.id);
            if (index !== -1) {
                state.events[index] = action.payload;
            }
        },
        removeEventFromState: (state, action: PayloadAction<string>) => {
            state.events = state.events.filter(event => event.id !== action.payload);
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Academic Calendars
            .addCase(fetchAcademicCalendars.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAcademicCalendars.fulfilled, (state, action) => {
                state.loading = false;
                state.academicCalendars = action.payload;
            })
            .addCase(fetchAcademicCalendars.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Create Academic Calendar
            .addCase(createAcademicCalendar.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createAcademicCalendar.fulfilled, (state, action) => {
                state.loading = false;
                state.academicCalendars.push(action.payload);
            })
            .addCase(createAcademicCalendar.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Update Semester Dates
            .addCase(updateSemesterDates.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateSemesterDates.fulfilled, (state, action) => {
                state.loading = false;
                // Update the academic calendar in state
                if (state.selectedAcademicCalendar &&
                    state.selectedAcademicCalendar._id === action.payload._id) {
                    state.selectedAcademicCalendar = action.payload;
                }

                const index = state.academicCalendars.findIndex(cal => cal._id === action.payload._id);
                if (index !== -1) {
                    state.academicCalendars[index] = action.payload;
                }
            })
            .addCase(updateSemesterDates.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // NEW: Delete Academic Calendar
            .addCase(deleteAcademicCalendar.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteAcademicCalendar.fulfilled, (state, action) => {
                state.loading = false;
                // Remove from academic calendars list
                state.academicCalendars = state.academicCalendars.filter(
                    cal => cal.academicYear !== action.payload
                );

                // Clear selected calendar if it matches the deleted one
                if (state.selectedAcademicCalendar &&
                    state.selectedAcademicCalendar.academicYear === action.payload) {
                    state.selectedAcademicCalendar = null;
                    state.selectedSemester = null;
                    state.events = [];
                }
            })
            .addCase(deleteAcademicCalendar.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Select Academic Calendar
            .addCase(selectAcademicCalendar.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(selectAcademicCalendar.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedAcademicCalendar = action.payload.academicCalendar;
                state.selectedSemester = action.payload.semester;
                state.events = action.payload.events;
            })
            .addCase(selectAcademicCalendar.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Fetch Events
            .addCase(fetchEvents.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchEvents.fulfilled, (state, action) => {
                state.loading = false;
                state.events = action.payload;
            })
            .addCase(fetchEvents.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Create Event
            .addCase(createEvent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createEvent.fulfilled, (state, action) => {
                state.loading = false;
                state.events.push(action.payload);
            })
            .addCase(createEvent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Update Event
            .addCase(updateEvent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateEvent.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.events.findIndex(event => event.id === action.payload.id);
                if (index !== -1) {
                    state.events[index] = action.payload;
                }
            })
            .addCase(updateEvent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Delete Event
            .addCase(deleteEvent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteEvent.fulfilled, (state, action) => {
                state.loading = false;
                state.events = state.events.filter(event => event.id !== action.payload.eventId);

                // Update the selected academic calendar
                if (state.selectedAcademicCalendar &&
                    state.selectedAcademicCalendar._id === action.payload.updatedCalendar._id) {
                    state.selectedAcademicCalendar = action.payload.updatedCalendar;
                }

                // Update academic calendars list
                const index = state.academicCalendars.findIndex(cal => cal._id === action.payload.updatedCalendar._id);
                if (index !== -1) {
                    state.academicCalendars[index] = action.payload.updatedCalendar;
                }
            })
            .addCase(deleteEvent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Add Exam, Holiday, Event
            .addCase(addExamToCalendar.fulfilled, (state, action) => {
                updateCalendarState(state, action.payload.updatedCalendar, action.payload.semester);
            })
            .addCase(addHolidayToCalendar.fulfilled, (state, action) => {
                updateCalendarState(state, action.payload.updatedCalendar, action.payload.semester);
            })
            .addCase(addEventToCalendar.fulfilled, (state, action) => {
                updateCalendarState(state, action.payload.updatedCalendar, action.payload.semester);
            })

            // Update Exam, Holiday, Event
            .addCase(updateExamInCalendar.fulfilled, (state, action) => {
                updateCalendarState(state, action.payload.updatedCalendar, action.payload.semester);
            })
            .addCase(updateHolidayInCalendar.fulfilled, (state, action) => {
                updateCalendarState(state, action.payload.updatedCalendar, action.payload.semester);
            })
            .addCase(updateEventInCalendar.fulfilled, (state, action) => {
                updateCalendarState(state, action.payload.updatedCalendar, action.payload.semester);
            })

            // Delete Holiday, Event, Exam
            .addCase(deleteHolidayFromCalendar.fulfilled, (state, action) => {
                updateCalendarState(state, action.payload.updatedCalendar, action.payload.semester);
            })
            .addCase(deleteEventFromCalendar.fulfilled, (state, action) => {
                updateCalendarState(state, action.payload.updatedCalendar, action.payload.semester);
            })
            .addCase(deleteExamFromCalendar.fulfilled, (state, action) => {
                updateCalendarState(state, action.payload.updatedCalendar, action.payload.semester);
            });
    },
});

// Helper function to update calendar state
function updateCalendarState(state: CalendarState, updatedCalendar: AcademicCalendar, semester: SemesterType) {
    // Update selected academic calendar if it matches
    if (state.selectedAcademicCalendar &&
        state.selectedAcademicCalendar._id === updatedCalendar._id) {
        state.selectedAcademicCalendar = updatedCalendar;
    }

    // Update academic calendars list
    const index = state.academicCalendars.findIndex(cal => cal._id === updatedCalendar._id);
    if (index !== -1) {
        state.academicCalendars[index] = updatedCalendar;
    }

    // Update events if the semester matches
    if (state.selectedSemester === semester) {
        state.events = calendarApi.transformToCalendarEvents(updatedCalendar, semester);
    }
}

export const {
    setSelectedDate,
    setCurrentMonth,
    setView,
    setSelectedSemester,
    setSelectedAcademicCalendar,
    clearSelectedCalendar,
    clearError,
    updateAcademicCalendarInState,
    addEventToState,
    updateEventInState,
    removeEventFromState
} = calendarSlice.actions;

export default calendarSlice.reducer;
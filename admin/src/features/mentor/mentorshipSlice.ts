/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import type {
    IDepartmentMentorship,
    MentorshipState,
    AssignmentRequest,
    IMentee,
    IStaffMentor,
    IMentorshipSession,
    ISession,
    IDepartmentSessionsResponse,
    ISessionData as ISessionDataType
} from '@/types/mentorship';
 

// Fix the initialState to match MentorshipState interface
const initialState: MentorshipState = {
    departmentMentorship: null,
    loading: false,
    error: null,
    assignedStudents: [],
    unassignedStudents: [],
    availableStaff: [],
    filteredUnassignedStudents: [],
    filteredStaff: [],
    departmentSessions: "Not Data Found",
    sessionsLoading: false,
    filters: {
        stream: 'all',
        shift: 'all',
        program: 'all',
        searchTerm: ''
    },
    availableStreams: ['all'],
    availableShifts: ['all'],
    availablePrograms: ['all']
};

// Async thunks (keep these the same)
export const fetchDepartmentMentorship = createAsyncThunk(
    'mentorship/fetchDepartmentMentorship',
    async (departmentCode: string, { rejectWithValue }) => {
        try {
            const response = await axios.get(`http://117.232.64.75/api/staff/mentorship/${departmentCode}/`);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to fetch mentorship data'
            );
        }
    }
);

export const assignStudentsToMentor = createAsyncThunk(
    'mentorship/assignStudentsToMentor',
    async (assignmentData: AssignmentRequest, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `http://117.232.64.75/api/staff/mentorship/${assignmentData.department_code}/assign`,
                {
                    staff_id: assignmentData.staffId,
                    student_ids: assignmentData.studentIds, // Fixed: should be student_ids
                    stream: assignmentData.streamName,
                    shift: assignmentData.shiftName
                }
            );
            return response.data;
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to assign students'
            );
        }
    }
);

export const assignMultipleStudents = createAsyncThunk(
    'mentorship/assignMultipleStudents',
    async (assignments: AssignmentRequest[], { rejectWithValue }) => {
        try {
            const promises = assignments.map(assignment =>
                axios.post(
                    `http://117.232.64.75/api/staff/mentorship/${assignment.department_code}/assign`,
                    {
                        staff_id: assignment.staffId,
                        student_ids: assignment.studentIds,
                        stream: assignment.streamName,
                        shift: assignment.shiftName
                    }
                )
            );

            const results = await Promise.all(promises);
            return { results: results.map(result => result.data), assignments };
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to assign students'
            );
        }
    }
);

export const getDepartmentMentoringSessionsData = createAsyncThunk(
    'mentorship/getDepartmentMentoringSessionsData',
    async (departmentCode: string, { rejectWithValue }) => {
        try {
            const response = await axios.get(`http://117.232.64.75/api/staff/mentorship/get_department_session/${departmentCode}/`);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to fetch mentorship sessions data'
            );
        }
    }
);
 

export const createSession = createAsyncThunk(
    'mentorship/createSession',
    async (
        {
            department_code,
            staff_id,
            student_id,
            sessionData
        }: {
            department_code: string;
            staff_id: string;
            student_id: string;
            sessionData: {
                session_date: string;
                next_session_date?: string;
                details_matters: {
                    attendance: string,
                    academicPerformance: string,
                    arrears: string,
                    personalGoals: string,
                    professionalGoals: string,
                    talents: string,
                    others: string,
                    othersSpecify: string
                }
                mentor_feedback: string;
                positive_traits: string;
                corrective_measures: string;
                status: string;
            };
        },
        { rejectWithValue }
    ) => {
        try {
            const response = await axios.post(
                `http://117.232.64.75/api/staff/mentorship/${department_code}/${staff_id}/${student_id}/session`,
                sessionData
            );
            return {
                ...response.data,
                staff_id,
                student_id,
                session: sessionData
            };
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to create session'
            );
        }
    }
);

// Filter helper functions
const applyAllFilters = (state: MentorshipState) => {
    let filtered = state.unassignedStudents;

    if (state.filters.stream !== 'all') {
        filtered = filtered.filter(student => student.stream === state.filters.stream);
    }

    if (state.filters.shift !== 'all') {
        filtered = filtered.filter(student => student.shift === state.filters.shift);
    }

    if (state.filters.program !== 'all') {
        filtered = filtered.filter(student => student.program_code === state.filters.program);
    }

    if (state.filters.searchTerm) {
        const term = state.filters.searchTerm.trim().toLowerCase();
        filtered = filtered.filter(student => {
            const name = student.student_name?.toLowerCase() ?? '';
            const roll = student.student_id?.toString() ?? '';
            const stream = student.stream?.toLowerCase() ?? '';
            const email = student.student_email?.toLowerCase() ?? '';

            return name.includes(term) || roll.includes(term) || stream.includes(term) || email.includes(term);
        });
    }

    return filtered;
};

const filterStaffByStreamShift = (state: MentorshipState, streamFilter: string, shiftFilter: string) => {
    if (streamFilter === 'all' && shiftFilter === 'all') {
        return state.availableStaff;
    }

    return state.availableStaff.filter(staff => {
        if (!state.departmentMentorship) return false;

        let staffBelongsToStreamShift = false;

        state.departmentMentorship.streams.forEach(stream => {
            if (streamFilter !== 'all' && stream.name !== streamFilter) return;

            stream.shifts.forEach(shift => {
                if (shiftFilter !== 'all' && shift.name !== shiftFilter) return;

                const staffInShift = shift.staff_mentors.find(mentor =>
                    mentor.staff_id === staff.staff_id
                );

                if (staffInShift) {
                    staffBelongsToStreamShift = true;
                }
            });
        });

        return staffBelongsToStreamShift;
    });
};

// Data transformation functions
const transformMentorshipData = (departmentMentorship: IDepartmentMentorship) => {
    const assignedStudents: IMentee[] = [];
    const unassignedStudents: IMentee[] = [];
    const availableStaff: IStaffMentor[] = [];

    const streams = new Set<string>(['all']);
    const shifts = new Set<string>(['all']);
    const programs = new Set<string>(['all']);

    departmentMentorship.streams.forEach(stream => {
        streams.add(stream.name);

        stream.shifts.forEach(shift => {
            shifts.add(shift.name);

            shift.staff_mentors.forEach(mentor => {
                availableStaff.push({
                    ...mentor,
                    staff_id: mentor.staff_id,
                    staff_name: mentor.staff_name,
                    staff_email: mentor.staff_email,
                    designation: mentor.designation,
                    department: departmentMentorship.department_name,
                    salute: '',
                    stream: stream.name,
                    shift: shift.name
                });

                mentor.assigned_students?.batches.forEach(batch => {
                    programs.add(batch.program_code);
                    assignedStudents.push(...batch.students.map(student => ({
                        ...student,
                        stream: stream.name,
                        shift: shift.name,
                        batch: batch.batch,
                        program_code: batch.program_code,
                        program_type: batch.program_type,
                        sessions: student.sessions || []
                    })));
                });
            });

            shift.unassigned_students.batches.forEach(batch => {
                programs.add(batch.program_code);
                unassignedStudents.push(...batch.students.map(student => ({
                    ...student,
                    stream: stream.name,
                    shift: shift.name,
                    batch: batch.batch,
                    program_code: batch.program_code,
                    program_type: batch.program_type
                })));
            });
        });
    });

    return {
        assignedStudents,
        unassignedStudents,
        availableStaff,
        availableStreams: Array.from(streams),
        availableShifts: Array.from(shifts),
        availablePrograms: Array.from(programs)
    };
};

// Slice with data transformation
const mentorshipSlice = createSlice({
    name: 'mentorship',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setStreamFilter: (state, action: PayloadAction<string>) => {
            state.filters.stream = action.payload;
            state.filteredUnassignedStudents = applyAllFilters(state);
            state.filteredStaff = filterStaffByStreamShift(state, action.payload, state.filters.shift);
        },
        setShiftFilter: (state, action: PayloadAction<string>) => {
            state.filters.shift = action.payload;
            state.filteredUnassignedStudents = applyAllFilters(state);
            state.filteredStaff = filterStaffByStreamShift(state, state.filters.stream, action.payload);
        },
        setProgramFilter: (state, action: PayloadAction<string>) => {
            state.filters.program = action.payload;
            state.filteredUnassignedStudents = applyAllFilters(state);
        },
        setSearchFilter: (state, action: PayloadAction<string>) => {
            state.filters.searchTerm = action.payload;
            state.filteredUnassignedStudents = applyAllFilters(state);
        },
        filterStaff: (state, action: PayloadAction<string>) => {
            const term = action.payload?.trim().toLowerCase() || '';

            if (!term) {
                state.filteredStaff = filterStaffByStreamShift(state, state.filters.stream, state.filters.shift);
                return;
            }

            const streamShiftFilteredStaff = filterStaffByStreamShift(state, state.filters.stream, state.filters.shift);
            state.filteredStaff = streamShiftFilteredStaff.filter(staff => {
                const name = staff.staff_name?.toLowerCase() ?? '';
                const desig = staff.designation?.toLowerCase() ?? '';
                const mail = staff.staff_email?.toLowerCase() ?? '';
                return name.includes(term) || desig.includes(term) || mail.includes(term);
            });
        },
        clearFilters: (state) => {
            state.filters = {
                stream: 'all',
                shift: 'all',
                program: 'all',
                searchTerm: ''
            };
            state.filteredUnassignedStudents = state.unassignedStudents;
            state.filteredStaff = state.availableStaff;
        },
        applyFilters: (state) => {
            state.filteredUnassignedStudents = applyAllFilters(state);
            state.filteredStaff = filterStaffByStreamShift(state, state.filters.stream, state.filters.shift);
        },
        addSessionLocally: (
            state,
            action: PayloadAction<{
                staff_id: string;
                student_id: string;
                session: IMentorshipSession;
            }>
        ) => {
            const { staff_id, student_id, session } = action.payload;

            if (!state.departmentMentorship) return;

            let sessionAdded = false;

            state.departmentMentorship.streams.forEach(stream => {
                stream.shifts.forEach(shift => {
                    shift.staff_mentors.forEach(mentor => {
                        if (mentor.staff_id === staff_id) {
                            mentor.assigned_students?.batches.forEach(batch => {
                                const student = batch.students.find(
                                    (st: any) => st.student_id === Number(student_id)
                                );
                                if (student) {
                                    if (!student.sessions) {
                                        student.sessions = [];
                                    }
                                    student.sessions.push(session);
                                    sessionAdded = true;
                                }
                            });
                        }
                    });
                });
            });

            if (sessionAdded) {
                const transformedData = transformMentorshipData(state.departmentMentorship);
                state.assignedStudents = transformedData.assignedStudents;
            }
        },
        // New reducers for the plain actions you're dispatching
        setAvailableStaff: (state, action: PayloadAction<any>) => {
            // Handle the plain action from App.tsx
            if (action.payload.data) {
                const transformedData = transformMentorshipData(action.payload.data);
                state.availableStaff = transformedData.availableStaff;
                state.filteredStaff = transformedData.availableStaff;
            }
        },
        setDepartmentMentoringSessionsData: (state, action: PayloadAction<any>) => {
            // Handle the plain action from App.tsx
            state.departmentSessions = action.payload;
        },
        // New reducer to clear sessions
        clearSessions: (state) => {
            state.departmentSessions = "Not Data Found";
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch department mentorship
            .addCase(fetchDepartmentMentorship.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchDepartmentMentorship.fulfilled, (state, action) => {
                state.loading = false;
                state.departmentMentorship = action.payload.data;

                const transformedData = transformMentorshipData(action.payload.data);
                state.assignedStudents = transformedData.assignedStudents;
                state.unassignedStudents = transformedData.unassignedStudents;
                state.availableStaff = transformedData.availableStaff;

                state.availableStreams = transformedData.availableStreams;
                state.availableShifts = transformedData.availableShifts;
                state.availablePrograms = transformedData.availablePrograms;

                state.filteredUnassignedStudents = transformedData.unassignedStudents;
                state.filteredStaff = transformedData.availableStaff;
            })
            .addCase(fetchDepartmentMentorship.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Fetch department mentoring sessions
            .addCase(getDepartmentMentoringSessionsData.pending, (state) => {
                state.sessionsLoading = true;
                state.error = null;
            })
            .addCase(getDepartmentMentoringSessionsData.fulfilled, (state, action) => {
                state.sessionsLoading = false;
                state.departmentSessions = action.payload as IDepartmentSessionsResponse;
            })
            .addCase(getDepartmentMentoringSessionsData.rejected, (state, action) => {
                state.sessionsLoading = false;
                state.error = action.payload as string;
            })
            // Assign students to mentor
            .addCase(assignStudentsToMentor.pending, (state) => {
                state.loading = true;
            })
            .addCase(assignStudentsToMentor.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(assignStudentsToMentor.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Assign multiple students
            .addCase(assignMultipleStudents.pending, (state) => {
                state.loading = true;
            })
            .addCase(assignMultipleStudents.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(assignMultipleStudents.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as any;
            }) 
            // Create session
            .addCase(createSession.pending, (state) => {
                state.loading = true;
            })
            .addCase(createSession.fulfilled, (state, action) => {
                state.loading = false;

                const { staff_id, student_id, session } = action.payload;

                if (state.departmentMentorship) {
                    let sessionAdded = false;

                    state.departmentMentorship.streams.forEach(stream => {
                        stream.shifts.forEach(shift => {
                            shift.staff_mentors.forEach(mentor => {
                                if (mentor.staff_id === staff_id) {
                                    mentor.assigned_students?.batches.forEach(batch => {
                                        const student = batch.students.find(
                                            (st: any) => st.student_id === Number(student_id)
                                        );
                                        if (student) {
                                            if (!student.sessions) {
                                                student.sessions = [];
                                            }
                                            student.sessions.push(session);
                                            sessionAdded = true;
                                        }
                                    });
                                }
                            });
                        });
                    });

                    if (sessionAdded) {
                        const transformedData = transformMentorshipData(state.departmentMentorship);
                        state.assignedStudents = transformedData.assignedStudents;
                    }
                }
            })
            .addCase(createSession.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    }
});

// Helper function to transform API session data to MentorFormData
export const transformSessionToMentorForm = (sessionDataed: ISession): any => {
    // Get the first session data or use empty object as fallback
    const firstSession = sessionDataed.sessionData[0] || {} as ISessionDataType;

    // Get details_matters from the first session
    const details = firstSession.details_matters?.[0] || {} as any;

    return {
        studentRollNo: sessionDataed.student_id.toString(),
        dateOfMeeting: firstSession.session_date || '',
        nextMeetingDate: firstSession.next_session_date || firstSession.session_date || '',
        mattersDiscussed: {
            attendance: details.attendance || '',
            academicPerformance: details.academicPerformance || '',
            arrears: details.arrears || '',
            personalGoals: details.personalGoals || '',
            professionalGoals: details.professionalGoals || '',
            talents: details.talents || '',
            others: details.others || '',
            othersSpecify: details.othersSpecify || ''
        },
        mentorFeedback: firstSession.mentor_feedback || '',
        positiveTraits: firstSession.positive_traits || '',
        correctiveMeasures: firstSession.corrective_measures || '',
        staffId: sessionDataed.staff_id || 'N/A',
        staffName: 'Mentor',
        submittedAt: firstSession.session_date || new Date().toISOString(),
        status: firstSession.status || 'completed'
    };
};

// Helper function to get assignment map
export const getAssignmentMap = (state: MentorshipState) => {
    const assignmentMap = new Map<string, { staffId: string; staffName: string }>();

    if (!state.departmentMentorship) return assignmentMap;

    state.assignedStudents.forEach(student => {
        state.departmentMentorship?.streams.forEach(stream => {
            stream.shifts.forEach(shift => {
                shift.staff_mentors.forEach(mentor => {
                    const hasStudent = mentor.assigned_students?.batches.some(batch =>
                        batch.students.some(s => s.student_id === student.student_id)
                    );
                    if (hasStudent) {
                        assignmentMap.set(student.student_id.toString(), {
                            staffId: mentor.staff_id,
                            staffName: mentor.staff_name
                        });
                    }
                });
            });
        });
    });

    return assignmentMap;
};

// Helper function to get staff assignment counts with stream/shift filtering
export const getStaffAssignmentCounts = (state: MentorshipState) => {
    const counts = new Map<string, number>();
    if (!state.departmentMentorship) return counts;

    state.departmentMentorship.streams.forEach(stream => {
        if (state.filters.stream !== 'all' && stream.name !== state.filters.stream) return;

        stream.shifts.forEach(shift => {
            if (state.filters.shift !== 'all' && shift.name !== state.filters.shift) return;

            shift.staff_mentors.forEach(mentor => {
                let count = 0;
                mentor.assigned_students?.batches.forEach(batch => {
                    count += batch.students.length;
                });
                counts.set(mentor.staff_id, count);
            });
        });
    });

    return counts;
};

// Helper function to get student sessions
export const getStudentSessions = (state: MentorshipState, student_id: string) => {
    if (!state.departmentMentorship) return [];

    let sessions: IMentorshipSession[] = [];

    state.departmentMentorship.streams.forEach(stream => {
        stream.shifts.forEach(shift => {
            shift.staff_mentors.forEach(mentor => {
                mentor.assigned_students?.batches.forEach(batch => {
                    const student = batch.students.find(
                        (st: any) => st.student_id === Number(student_id)
                    );
                    if (student && student.sessions) {
                        sessions = student.sessions;
                    }
                });
            });
        });
    });

    return sessions;
};

export const {
    clearError,
    setLoading,
    setStreamFilter,
    setShiftFilter,
    setProgramFilter,
    setSearchFilter,
    filterStaff,
    clearFilters,
    applyFilters,
    addSessionLocally,
    setAvailableStaff,
    setDepartmentMentoringSessionsData,
    clearSessions
} = mentorshipSlice.actions;

export default mentorshipSlice.reducer;
import settingsReducer from '@/features/adminSettings/settingsSlice'
import submissionsReducer from '@/features/dailyReport/submissionSlice'
import { configureStore } from '@reduxjs/toolkit'
import programsReducer from '@/features/programs/programsSlice';
import courseReducer from '@/features/course/courseSlice'
import departmentReducer from '@/features/department/departmentSlice'
import calendarReducer from '@/features/events/calendarSlice'
import timetableReducer from '@/features/timetable/timetableSlice'
import attendanceReducer from '@/features/timetable/attendanceSlice'
import nominalReducer from '@/features/department/nominalSlice'
import examScheduleSlice from '@/features/examination/examScheduleSlice'
import staffTimetableReducer from '@/features/timetable/stafftimetableSlice'
import mentorshipslice from '@/features/mentor/mentorshipSlice'
import authReducer from '@/features/auth/loginSlice';
import staffSlice from '@/features/staff/staffSlice';
import studentSlice from '@/features/student/studentSlice';
import partVClubReducer from '@/features/club/partVClubSlice';
export const store = configureStore({
    reducer: {
        auth: authReducer,
        settings: settingsReducer,
        courses: courseReducer,
        departments: departmentReducer,
        calendar: calendarReducer,
        programs: programsReducer,
        timetable: timetableReducer,
        attendance: attendanceReducer,
        nominalroll: nominalReducer,
        staffTimetable: staffTimetableReducer,
        examSchedule: examScheduleSlice,
        mentorship: mentorshipslice,
        staff: staffSlice,
        students: studentSlice,
        partVClubs: partVClubReducer,
        submissions: submissionsReducer,
    },
})

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch
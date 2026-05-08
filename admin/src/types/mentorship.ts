
export interface IMentorshipSession {
    _id?: string;
    session_date: string;
    next_session_date?: string;
    details_matters: Idetails_matters;
    mentor_feedback: string;
    positive_traits: string;
    corrective_measures: string;
    status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
    createdAt?: string;
    updatedAt?: string;
}

export interface IMentee {
    _id?: string;
    student_id: number;
    student_name: string;
    student_email: string;
    assigned_at: string;
    active_status: boolean;
    sessions: IMentorshipSession[];
    createdAt?: string;
    updatedAt?: string;
    stream?: string;
    shift?: string;
    batch?: string;
    program_code?: string;
    program_type?: string;
}

export interface IBatch {
    batch: string;
    program_code: string;
    program_type: 'UG' | 'PG';
    students: IMentee[];
}

export interface IStaffMentor {
    _id?: string;
    staff_id: string;
    staff_name: string;
    staff_email: string;
    designation: string;
    department: string;
    max_students?: number;
    salute: string;
    shift: 'Shift-1' | 'Shift-2';
    assigned_students?: {
        batches: IBatch[];
    };
    stream?: string;
    active_status?: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface Idetails_matters {
    attendance: string,
    academicPerformance: string,
    arrears: string,
    personalGoals: string,
    professionalGoals: string,
    talents: string,
    others?: string,
    othersSpecify?: string
}

export interface IsessionData {
    session_date: string;
    next_session_date?: string;
    details_matters: Idetails_matters[];
    mentor_feedback: string;
    positive_traits: string;
    corrective_measures: string;
    status: string;
    createdAt: string;
}

export interface ISession {
    department_code: string;
    staff_id: string;
    student_id: number;
    student_name?: string;
    student_email?: string;
    sessionData: IsessionData[];
    success?: string;
    data?: IsessionData[];
}
export interface IShift {
    name: 'Shift-1' | 'Shift-2';
    staff_mentors: IStaffMentor[];
    unassigned_students: {
        batches: IBatch[];
    };
    _id?: string;
}

export interface IStream {
    name: 'Aided' | 'Self-Finance';
    shifts: IShift[];
    _id?: string;
}

export interface IDepartmentMentorship {
    _id: string;
    department_name: string;
    department_code: string;
    streams: IStream[];
    active: boolean;
    createdAt?: string;
    updatedAt?: string;
    total_students?: number;
    total_mentors?: number;
    unassigned_students_count?: number;
}

// API Request types
export interface AssignmentRequest {
    department_code: string;
    studentIds: number[]; // This will be sent as student_ids in the API call
    staffId: string;
    streamName: string;
    shiftName: string;
    // Remove batch and programCode as they're not needed
}

export interface SessionCreateRequest {
    department_code: string;
    staffId: string;
    studentId: number;
    session: Omit<IMentorshipSession, '_id' | 'createdAt' | 'updatedAt'>;
}

export interface MentorFormData {
  studentRollNo: string;
  dateOfMeeting: Date | undefined;
  mattersDiscussed: {
    attendance: string;
    academicPerformance: string;
    arrears: string;
    personalGoals: string;
    professionalGoals: string;
    talents: string;
    others: string;
    othersSpecify: string;
  };
  mentorFeedback: string;
  positiveTraits: string;
  correctiveMeasures: string;
  nextMeetingDate: Date | undefined;
}

export interface IDepartmentSessionsResponse {
    success: boolean;
    total_sessions: number;
    data: ISessionData[];
}
export interface ISessionData {
    session_date: string;
    student_id: number;
    student_name: string;
    student_email: string | null;
    details_matters: Array<{
        attendance: string;
        academicPerformance: string;
        arrears: string;
        personalGoals: string;
        professionalGoals: string;
        talents: string;
        others: string;
        othersSpecify: string;
    }> | string[]; // Allow both object array and string array
    mentor_feedback: string;
    positive_traits: string;
    corrective_measures: string;
    status: string;
    createdAt: string;
    updatedAt: string;
} 
export interface MentorshipState {
    departmentMentorship: IDepartmentMentorship | null;
    loading: boolean;
    error: string | null;
    assignedStudents: IMentee[];
    unassignedStudents: IMentee[];
    availableStaff: IStaffMentor[];
    filteredUnassignedStudents: IMentee[];
    filteredStaff: IStaffMentor[];
    departmentSessions: IDepartmentSessionsResponse | "Not Data Found";
    sessionsLoading: boolean;
    filters: {
        stream: string;
        shift: string;
        program: string;
        searchTerm: string;
    };
    availableStreams: string[];
    availableShifts: string[];
    availablePrograms: string[];
}
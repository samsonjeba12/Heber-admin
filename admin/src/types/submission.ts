export interface Submission {
  _id: string;
  user: string | { id: string; name: string; email: string };
  userName: string;
  workDone: string;
  status: 'complete' | 'incomplete';
  submittedAt: string;
  updatedAt: string;
  createdAt: string;
}

export interface SubmissionState {
  submissions: Submission[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}

export interface CreateSubmissionData {
  workDone: string;
  status: 'complete' | 'incomplete';
  userName: string;
}

export interface UpdateSubmissionData {
  id: string;
  workDone?: string;
  status?: 'complete' | 'incomplete';
  userName?: string;
}

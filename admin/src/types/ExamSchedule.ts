// types/ExamSchedule.ts
export interface Staff {
  _id: string;
  salute: string;
  staffname: string;
  staffid: string;
  alt_staffid: string;
  department: string;
  designation: string;
  phones: string[];
  email: string;
  doj : string;
  stream: string;
  staffType: string;
  joining_date:string;
  employee_type:string;
  role: string;
  authorization: {
    view: string[];
    edit: string[];
    delete: string[];
  };
  createdAt: string;
  updatedAt: string;
  __v: number;
  years_of_experience?: number; // Added field
  category?: StaffCategory; // Added field
  dutyStatus?: DutyStatus; // Added field
  incharge?: string; // Added field   
}

export interface StaffAssign {
  _id: string;
  staffname: string;
  department: string;
  designation: string;
  category: string;
  dutyStatus: string;
  years_of_experience: number;
  doj: string;
  incharge: string;
}

export interface StaffAllocation extends Staff {
  years_of_experience: number;
  slots_allocated: number;
  duty_dates: DutyDate[];
  shift: string;
}

export interface DutyDate {
  date: string;
  shift: 'FN' | 'AN';
}

export interface AvailableDate {
  date: string;
  fn_capacity: number;
  an_capacity: number;
}

export interface DateLoads {
  [date: string]: {
    fn: number;
    an: number;
  };
}

export type StaffCategory = 'teaching' | 'squad' | 'committee' | 'block_incharge';
export type DutyStatus = 'available' | 'ml' | 'releaved';
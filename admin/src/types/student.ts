/* eslint-disable @typescript-eslint/no-explicit-any */ 
// types/index.ts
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
  gender:string;
  doj: string;
  dob:string;
  marital_status:string;
  blood_group:string;
  stream: string;
  nationality:string;
  staffType: string;
  college_email:string;
  department_name:string;
  alternate_phone:string;
  joining_date:string;
  shift:string;
  employee_type:string;
  phone:string
  isActive:string;
  role: string;
  address:{
    present :{
      street:string;
      city:string;
      state:string;
      pincode:string;
    },
    permanent:{
      street:string;
      city:string;
      state:string;
      pincode:string;
    }
  }
  authorization: {
    view: string[];
    edit: string[];
    delete: string[];
  };
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface Student {
  _id: string;
  name: string;
  roll_no: number;
  application_no: number;
  college_id: string;
  stream: string;
  shift: string;
  admission_number: number;
  admission_date: string;
  batch: string;
  photo: string;
  personal_info: {
    dob: string;
    gender: string;
    blood_group: string;
    nationality: string;
    religion: string;
    community: string;
    caste: string;
    denom: string;
    denom_group: string;
    diocese: string;
    aadhar: string;
    passport_number: string;
    epic_voter_no: string;
    first_graduation: boolean;
    physically_challenged: boolean;
    disability_type: string;
    disability_percent: string;
    mother_tongue: string;
    family: {
      ex_service: boolean;
      ex_grade: string;
      father: {
        name: string;
        occupation: string;
        mobile_no: string;
        email: string;
        income: number;
      };
      mother: {
        name: string;
        occupation: string;
        mobile_no: string;
        email: string;
        income: number;
      };
      guardian: {
        name: string;
        relationship: string;
        mobile_no: string | null;
        email: string;
      };
    };
  };
  contact: {
    student_email: string;
    mobile_no: number;
    alternate_mobile_no: number | null;
    address: {
      communication: {
        address_line1: string;
        address_line2: string;
        city: string;
        state: string;
        pincode: string;
        country: string;
      };
      permanent: {
        address_line1: string;
        address_line2: string;
        city: string;
        state: string;
        pincode: string;
        country: string;
      };
    };
  };
  academic_info: Array<{
    qualification: string;
    institution: string;
    board: string;
    year_of_passing: number | null;
    percentage: number;
    marksheet: string;
    schooling_type: string;
    study_medium: string;
    umis: string;
    emis: string;
    achievement: string[];
    schooling_address: {
      address_type: string;
      city: string;
      state: string;
      pincode: string;
      country: string;
    };
  }>;
  current_academic: {
    degree_type: string;
    degree_name: string;
    department: string | null;
    section: string;
    part_one: string;
    part_five: string;
    umis: string;
    semesters: any[];
    extra_curricular: any[];
    program_name:string;
  };
  disciplinary: any[];
  remarks: string;
  change_date: string | null;
  registration_date: string;
  left_date: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface Assignment {
  studentId: string;
  staffId: string;
  assignedAt: string;
}


export interface AuthState {
  user: {
    staffId: string;
    email: string;
    salute: string;
    staffname: string;
    role: string;
    stream: string;
    designation: string;
    department: string;
  };
  isAuthenticated: boolean;
}

 export interface StudentState {
  students: Student[];
  loading: boolean;
  error: string | null;
}

export interface MenteeAssignmentState {
  assignments: Assignment[];
  loading: boolean;
  error: string | null;
}
 
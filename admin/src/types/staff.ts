/* eslint-disable @typescript-eslint/no-explicit-any */
// types/staff.ts

export interface Publication {
  authors: string[];
  co_authors: string[];
  _id: string;
  title: string;
  journal_name?: string;
  conference_name?: string;
  book_title?: string;
  publisher?: string;
  isbn?: string;
  issn?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  year?: string;
  level?: string;
  indexing?: string;
  impact_factor?: number;
  citation_count?: number;
  author_position?: string;
  link?: string;
  location?: string;
  chapter_no?: string;
}

export interface ResearchExpertise {
  broad_area: string[];
  specialization: string[];
}

export interface Publications {
  journal_articles: Publication[];
  conference_papers: Publication[];
  book_chapters: Publication[];
  books_authored: Publication[];
  edited_volume: Publication[];
  patent: Publication[];
}

export interface Staff {
  _id: string;
  staff_id: string;
  bio_id: number;
  alt_staffid: string;
  salute: string;
  name: string;
  staffname?: string; // Optional for backward compatibility
  gender: string;
  dob: string;
  marital_status: string;
  college_email: string;
  email: string;
  phone: string;
  alternate_phone: string;
  blood_group: string;
  blood_group_input?: string;
  custom_blood_group: boolean;
  nationality: string;
  religion: string;
  mother_tongue: string;
  community: string;
  designation: string;
  department_code: string;
  department_name: string;
  shift: string;
  stream: string;
  aadhar_number: string | null;
  pan_number: string;
  joining_date: string;
  employee_type: string;
  isActive: boolean;

  // Address
  address: {
    present: {
      street: string;
      city: string;
      state: string;
      pincode: string;
    };
    permanent: {
      street: string;
      city: string;
      state: string;
      pincode: string;
    };
  };

  // Research and Publications
  research_expertise: ResearchExpertise;
  publications: Publications;

  // Other fields
  qualifications: any[];
  experience: any[];
  class_attend: class_attend[];
  isDoctorate: boolean;
  research_guidance: any[];
  intellectual_property: any[];
  funded_projects: any[];
  consultancy: any[];
  collaborations: any[];
  memberships: any[];
  editorial_roles: any[];
  awards: any[];
  events_participated: any[];
  innovation_activities: any[];
  disciplinary_actions: any[];
  

  // Authentication
  username: string;
  password: string;
  role: string;
  profile_pic: string;

  // Timestamps
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface class_attend{
  department_name:string;
  _id:string;
  program_id:string;
  year:string;
  section_name:string;
  dayOrder:number;
  hour:number;
  incharge:boolean;
}

export interface formSchemaacademic {
  authorName: string;
  publicationNature: string;
  publicationType: string;
  publicationYear: string;
  isbnIssn: string;
  publisherName: string;
  level: string;
  description: string;
}

export interface StaffState {
  staff: Staff[];
  loading: boolean;
  error: string | null;
  currentStaff: Staff | null;
  getallStaff: Staff[] | null;
  filteredStaff: Staff[];
} 
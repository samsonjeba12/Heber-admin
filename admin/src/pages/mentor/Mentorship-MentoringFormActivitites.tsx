/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'; 
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { createSession, fetchDepartmentMentorship } from '@/features/mentor/mentorshipSlice'
import type { MentorFormData } from '@/types/mentorship';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import type { RootState } from '@/lib/store';


const MentorForm: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state: RootState) => state.auth);
  const {
    departmentMentorship,
    assignedStudents,
    loading
  } = useAppSelector((state: RootState) => state.mentorship)

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<MentorFormData>({
    studentRollNo: '',
    dateOfMeeting: undefined,
    mattersDiscussed: {
      attendance: '',
      academicPerformance: '',
      arrears: '',
      personalGoals: '',
      professionalGoals: '',
      talents: '',
      others: '',
      othersSpecify: ''
    },
    mentorFeedback: '',
    positiveTraits: '',
    correctiveMeasures: '',
    nextMeetingDate: undefined
  });


  useEffect(() => {
    const loadData = async () => {
      await dispatch(fetchDepartmentMentorship(user!.department_code!));
    };

    if (user?.department_code) loadData();
  }, [dispatch, user]);

  // Get assigned mentees for the current staff member from Redux store
  const assignedMentees = useMemo(() => {
    if (!user?.staffId) {
      console.log('No staffId found in user:', user);
      return [];
    }

    if (!assignedStudents.length) {
      console.log('No assigned students available in Redux store');
      return [];
    }

    // Filter students assigned to current staff member
    const mentees = assignedStudents.filter(student => {
      // You might need to adjust this logic based on your actual data structure
      // This assumes the student data includes staff_id or similar field
      const isAssignedToCurrentStaff = true; // Replace with actual logic

      console.log(student);
      return isAssignedToCurrentStaff;
    });

    return mentees;
  }, [assignedStudents,user]);

  // Alternative approach: Extract mentees from departmentMentorship structure
  const assignedMenteesFromStructure = useMemo(() => {
    if (!user?.staffId || !departmentMentorship) {
      return [];
    }

    const mentees: any[] = [];

    // Navigate through the mentorship structure to find students assigned to this staff
    departmentMentorship.streams.forEach(stream => {
      stream.shifts.forEach(shift => {
        shift.staff_mentors.forEach(mentor => {
          if (mentor.staff_id === user.staffId) {
            mentor.assigned_students?.batches.forEach(batch => {
              batch.students.forEach(student => {
                mentees.push({
                  student_id: student.student_id,
                  student_name: student.student_name,
                  roll_no: student.student_id, // Using student_id as roll_no if roll_no doesn't exist
                  stream: stream.name,
                  shift: shift.name,
                  program_code: batch.program_code,
                  batch: batch.batch
                });
              });
            });
          }
        });
      });
    });

    return mentees;
  }, [departmentMentorship, user?.staffId]);

  // Use the appropriate mentees list
  const finalAssignedMentees = assignedMenteesFromStructure.length > 0
    ? assignedMenteesFromStructure
    : assignedMentees;

  // Handle form input changes
  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle matters discussed changes
  const handleMattersDiscussedChange = (field: keyof MentorFormData['mattersDiscussed'], value: string) => {
    setFormData(prev => ({
      ...prev,
      mattersDiscussed: {
        ...prev.mattersDiscussed,
        [field]: value
      }
    }));
  };

  // Handle form submission using Redux
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!formData.studentRollNo) {
      alert('Please select a student roll number');
      setIsSubmitting(false);
      return;
    }

    if (!formData.dateOfMeeting) {
      alert('Please select date of meeting');
      setIsSubmitting(false);
      return;
    }

    if (!departmentMentorship?.department_code) {
      alert('Department information not available');
      setIsSubmitting(false);
      return;
    }

    try {
      // Combine matters discussed into a single string for the API 
      const mattersDiscussedObject = {
        attendance: formData.mattersDiscussed.attendance,
        academicPerformance: formData.mattersDiscussed.academicPerformance,
        arrears: formData.mattersDiscussed.arrears,
        personalGoals: formData.mattersDiscussed.personalGoals,
        professionalGoals: formData.mattersDiscussed.professionalGoals,
        talents: formData.mattersDiscussed.talents,
        others: formData.mattersDiscussed.others,
        othersSpecify: formData.mattersDiscussed.othersSpecify
      };


      // Prepare session data for Redux action
      const sessionData = {
        session_date: format(formData.dateOfMeeting!, 'yyyy-MM-dd'),
        next_session_date: formData.nextMeetingDate ? format(formData.nextMeetingDate, 'yyyy-MM-dd') : undefined,
        details_matters: mattersDiscussedObject,
        mentor_feedback: formData.mentorFeedback,
        positive_traits: formData.positiveTraits,
        corrective_measures: formData.correctiveMeasures,
        status: 'completed'
      };

      // Dispatch the createSession action
      await dispatch(createSession({
        department_code: departmentMentorship.department_code,
        staff_id: user!.staffId!,
        student_id: formData.studentRollNo,
        sessionData
      }) as any).unwrap();

      alert('Mentoring session recorded successfully!');

      // Reset form
      setFormData({
        studentRollNo: '',
        dateOfMeeting: undefined,
        mattersDiscussed: {
          attendance: '',
          academicPerformance: '',
          arrears: '',
          personalGoals: '',
          professionalGoals: '',
          talents: '',
          others: '',
          othersSpecify: ''
        },
        mentorFeedback: '',
        positiveTraits: '',
        correctiveMeasures: '',
        nextMeetingDate: undefined
      });

    } catch (error: any) {
      console.error('Error creating session:', error);
      alert(`Error: ${error.message || 'Failed to create session'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get selected student details
  const selectedStudent = useMemo(() => {
    return finalAssignedMentees.find(mentee =>
      mentee.student_id.toString() === formData.studentRollNo ||
      mentee.roll_no?.toString() === formData.studentRollNo
    );
  }, [formData.studentRollNo, finalAssignedMentees]);

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Mentoring Form</h1>
        {finalAssignedMentees.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {finalAssignedMentees.length} mentee{finalAssignedMentees.length !== 1 ? 's' : ''} assigned to you
          </p>
        )}
      </div>

      {/* Mentoring Form */}
      <Card className="border">
        <CardHeader>
          <CardTitle className="text-xl font-medium">Mentoring Session Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Student Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="studentRollNo" className="text-sm font-medium">
                  Student Roll No *
                </Label>
                <Select
                  value={formData.studentRollNo}
                  onValueChange={(value) => handleInputChange('studentRollNo', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Roll Number" />
                  </SelectTrigger>
                  <SelectContent>
                    {finalAssignedMentees.length === 0 ? (
                      <SelectItem value="no-mentees" disabled>
                        {loading ? 'Loading mentees...' : 'No mentees assigned'}
                      </SelectItem>
                    ) : (
                      finalAssignedMentees.map((mentee) => (
                        <SelectItem
                          key={mentee.student_id || mentee.roll_no}
                          value={(mentee.student_id || mentee.roll_no).toString()}
                        >
                          {mentee.student_id || mentee.roll_no} - {mentee.student_name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {finalAssignedMentees.length === 0 && !loading && (
                  <p className="text-sm text-muted-foreground">
                    No students have been assigned to you yet.
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="dateOfMeeting" className="text-sm font-medium">
                  Date of Meeting *
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.dateOfMeeting ? (
                        format(formData.dateOfMeeting, 'MMMM dd, yyyy')
                      ) : (
                        <span>Select meeting date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.dateOfMeeting}
                      onSelect={(date) => handleInputChange('dateOfMeeting', date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Selected Student Info */}
            {selectedStudent && (
              <div className="p-4 bg-muted/50 rounded-lg border">
                <h4 className="font-medium mb-2">Selected Student</h4>
                <p className="text-sm text-foreground">
                  {selectedStudent.student_name} (Roll No: {selectedStudent.student_id || selectedStudent.roll_no}) - {selectedStudent.stream}
                  {selectedStudent.program_code && ` - ${selectedStudent.program_code}`}
                  {selectedStudent.batch && ` - Batch ${selectedStudent.batch}`}
                </p>
              </div>
            )}

            {/* Details of Matters Discussed */}
            <div className="space-y-4">
              <div>
                <Label className="text-lg font-medium">Details of Matters Discussed</Label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { id: 'attendance', label: 'Attendance Positions' },
                  { id: 'academicPerformance', label: 'Academic Performance' },
                  { id: 'arrears', label: 'Arrears if any' },
                  { id: 'personalGoals', label: 'Personal Goals' },
                  { id: 'professionalGoals', label: 'Professional Goals' },
                  { id: 'talents', label: 'Talents' },
                ].map((field) => (
                  <div key={field.id} className="space-y-3 p-4 border rounded-lg bg-card">
                    <div className="space-y-2">
                      <Label htmlFor={field.id} className="text-sm font-medium flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          id={field.id}
                          checked={!!formData.mattersDiscussed[field.id as keyof MentorFormData['mattersDiscussed']]}
                          onChange={(e) => {
                            if (e.target.checked) {
                              // When checked, set the value to the label name
                              handleMattersDiscussedChange(field.id as keyof MentorFormData['mattersDiscussed'], field.label);
                            } else {
                              // When unchecked, clear the text
                              handleMattersDiscussedChange(field.id as keyof MentorFormData['mattersDiscussed'], '');
                            }
                          }}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <span onClick={(e) => e.stopPropagation()}>
                          {field.label}
                        </span>
                      </Label>
                    </div>
                  </div>
                ))}
              </div>

              {/* Others section remains as textarea */}
              <div className="space-y-2 p-4 border rounded-lg bg-card">
                <Label htmlFor="others" className="text-sm font-medium">
                  Others
                </Label>
                <Textarea
                  id="others"
                  placeholder="Any other matters discussed..."
                  value={formData.mattersDiscussed.others}
                  onChange={(e) => handleMattersDiscussedChange('others', e.target.value)}
                  className="min-h-20"
                />
              </div>
 
            </div>

            {/* Mentor Feedback Section */}
            <div className="space-y-4">
              <div>
                <Label className="text-lg font-medium">Views of Mentor and Feedback</Label>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="mentorFeedback" className="text-sm font-medium">
                    Overall Feedback
                  </Label>
                  <Textarea
                    id="mentorFeedback"
                    placeholder="Provide your overall feedback and observations..."
                    value={formData.mentorFeedback}
                    onChange={(e) => handleInputChange('mentorFeedback', e.target.value)}
                    className="min-h-24"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="positiveTraits" className="text-sm font-medium">
                    Positive Traits / Behaviour Problems Identified
                  </Label>
                  <Textarea
                    id="positiveTraits"
                    placeholder="Note positive traits or any behavioral concerns..."
                    value={formData.positiveTraits}
                    onChange={(e) => handleInputChange('positiveTraits', e.target.value)}
                    className="min-h-24"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="correctiveMeasures" className="text-sm font-medium">
                    Corrective Measures / Remedial Action / Improvement Strategies Advocated
                  </Label>
                  <Textarea
                    id="correctiveMeasures"
                    placeholder="Suggest improvement strategies and corrective measures..."
                    value={formData.correctiveMeasures}
                    onChange={(e) => handleInputChange('correctiveMeasures', e.target.value)}
                    className="min-h-24"
                  />
                </div>
              </div>
            </div>

            {/* Next Meeting Date */}
            <div className="space-y-4">
              <div>
                <Label className="text-lg font-medium">Next Meeting Schedule</Label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nextMeetingDate" className="text-sm font-medium">
                    Date of Next Meeting
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.nextMeetingDate ? (
                          format(formData.nextMeetingDate, 'MMMM dd, yyyy')
                        ) : (
                          <span>Select next meeting date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.nextMeetingDate}
                        onSelect={(date) => handleInputChange('nextMeetingDate', date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-4 border-t">
              <Button
                type="submit"
                size="lg"
                disabled={!formData.studentRollNo || !formData.dateOfMeeting || isSubmitting || finalAssignedMentees.length === 0 || loading}
                className="px-8"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Mentoring Form'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default MentorForm;
/* eslint-disable @typescript-eslint/no-explicit-any */
// components/StaffAttendance.tsx
import React, { useEffect, useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectFixedStaffId,
  selectStaff,
  selectStaffTimetable,
  fetchStaffTimetableData,
  selectLoading,
  selectError,
} from '@/features/timetable/stafftimetableSlice';
import {
  fetchClassData,
  setSelectedDate,
  setSelectedDayOrder, 
  setAttendanceRecord,
  setAllAttendance,
  selectClassData,
  selectLoading as selectAttendanceLoading,
  selectError as selectAttendanceError,
  selectSelectedDate,
  selectSelectedDayOrder,
  selectSelectedHour,
  selectAttendanceRecords,
  type Student,
} from '@/features/timetable/attendanceSlice';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Clock, User, BookOpen, CheckCircle2, Users, Search, Save, Send, Eye, EyeOff } from 'lucide-react';

// Avatar component for student images
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const STATUS_CONFIG = {
  present: {
    variant: 'default' as const,
    icon: CheckCircle2,
    color: 'text-green-600',
    bgColor: 'bg-green-50/80 hover:bg-green-100',
    borderColor: 'border-green-200',
    ringColor: 'ring-green-500/20'
  },
  absent: {
    variant: 'destructive' as const,
    icon: AlertCircle,
    color: 'text-red-600',
    bgColor: 'bg-red-50/80 hover:bg-red-100',
    borderColor: 'border-red-200',
    ringColor: 'ring-red-500/20'
  },
  late: {
    variant: 'secondary' as const,
    icon: Clock,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50/80 hover:bg-amber-100',
    borderColor: 'border-amber-200',
    ringColor: 'ring-amber-500/20'
  },
} as const;

export const StaffAttendance: React.FC = () => {
  const dispatch = useDispatch();

  // Staff Timetable Selectors 
  const fixedStaffId = useSelector(selectFixedStaffId);
  const staff = useSelector(selectStaff);
  const staffTimetable = useSelector(selectStaffTimetable);
  const loading = useSelector(selectLoading);
  const error = useSelector(selectError);

  // Attendance Selectors
  const classData = useSelector(selectClassData);
  const attendanceLoading = useSelector(selectAttendanceLoading);
  const attendanceError = useSelector(selectAttendanceError);
  const selectedDate = useSelector(selectSelectedDate);
  const selectedDayOrder = useSelector(selectSelectedDayOrder);
  const selectedHour = useSelector(selectSelectedHour);
  const attendanceRecords = useSelector(selectAttendanceRecords);

  // Local State
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localAttendance, setLocalAttendance] = useState<{ [key: string]: string }>({});
  const [isAttendanceRecorded, setIsAttendanceRecorded] = useState(false);
  const [recordedAttendanceData, setRecordedAttendanceData] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'edit' | 'view'>('edit');
  const [enableDate] = useState<boolean>(false);
  const [selectedHours, setSelectedHours] = useState<number[]>([selectedHour || 1]);

  console.log('Local Attendance:', localAttendance);

  // Find the fixed staff member
  const fixedStaff = staff.find(s => s.staffid === fixedStaffId);

  useEffect(() => {
    dispatch(fetchStaffTimetableData() as any);
  }, [dispatch]);

  // Get unique classes from staff timetable for dropdown - ordered by program
  const uniqueClasses = useMemo(() => {
    const classesMap = new Map();

    staffTimetable.forEach(classItem => {
      const key = `${classItem.department}-${classItem.program}-${classItem.year}-${classItem.section}`;
      if (!classesMap.has(key)) {
        classesMap.set(key, {
          id: key,
          department: classItem.department,
          program: classItem.program,
          year: classItem.year,
          section: classItem.section,
          shift: classItem.shift,
          displayName: `${classItem.program} - Year ${classItem.year} - ${classItem.section} (${classItem.shift})`
        });
      }
    });

    // Sort classes by program name
    return Array.from(classesMap.values()).sort((a, b) =>
      a.program.localeCompare(b.program)
    );
  }, [staffTimetable]);

  // Get current date in YYYY-MM-DD format
  const getCurrentDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  // Set current date on component mount if no date is selected
  useEffect(() => {
    if (!selectedDate) {
      dispatch(setSelectedDate(getCurrentDate()));
    }
  }, [selectedDate, dispatch]);

  // Check if attendance is already recorded for the selected class, date, and hour
  const checkRecordedAttendance = () => {
    if (!selectedClass || !selectedDate || !selectedHours.length) return;

    // Check localStorage drafts first
    const draftKey = `attendanceDraft_${selectedClass.id}_${selectedDate}_${selectedHours.join('_')}`;
    const savedDraft = localStorage.getItem(draftKey);

    if (savedDraft) {
      const draftData = JSON.parse(savedDraft);
      setRecordedAttendanceData(draftData);
      setIsAttendanceRecorded(true);
      setViewMode('view');
      return;
    }

    // Check all drafts
    const allDrafts = JSON.parse(localStorage.getItem('attendanceDrafts') || '[]');
    const existingRecord = allDrafts.find((record: any) =>
      record.date === selectedDate &&
      record.hours?.join('_') === selectedHours.join('_') &&
      record.programme === selectedClass.program &&
      record.year === selectedClass.year &&
      record.section === selectedClass.section
    );

    if (existingRecord) {
      setRecordedAttendanceData(existingRecord);
      setIsAttendanceRecorded(true);
      setViewMode('view');
    } else {
      setIsAttendanceRecorded(false);
      setRecordedAttendanceData(null);
      setViewMode('edit');
    }
  };

  // Load recorded attendance data into the form
  const loadRecordedAttendance = () => {
    if (!recordedAttendanceData || !recordedAttendanceData.attendance) return;

    // Clear current attendance records first
    dispatch(setAllAttendance('present'));

    // Load recorded attendance
    recordedAttendanceData.attendance.forEach((item: any) => {
      dispatch(setAttendanceRecord({
        roll_no: item.roll_no,
        status: item.status as 'present' | 'absent' | 'late'
      }));
    });

    // Also update local storage
    const newLocalAttendance: { [key: string]: string } = {};
    recordedAttendanceData.attendance.forEach((item: any) => {
      newLocalAttendance[item.roll_no] = item.status;
    });
    setLocalAttendance(newLocalAttendance);
  };

  // Filter students based on search term
  const filteredStudents = useMemo(() => {
    if (!classData?.students) return [];

    return classData.students.filter(student =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.roll_no.toString().includes(searchTerm)
    ).sort((a, b) => a.roll_no - b.roll_no);
  }, [classData, searchTerm]);

  // Attendance summary
  const attendanceSummary = useMemo(() => {
    const records = Object.values(attendanceRecords);
    return {
      present: records.filter(status => status === 'present').length,
      absent: records.filter(status => status === 'absent').length,
      late: records.filter(status => status === 'late').length,
      total: classData?.students.length || 0
    };
  }, [attendanceRecords, classData]);

  // Handle class selection
  const handleClassChange = (classId: string) => {
    const selected = uniqueClasses.find(cls => cls.id === classId);
    setSelectedClass(selected);

    if (selected) {
      dispatch(fetchClassData({
        programme: selected.program,
        year: selected.year,
        section: selected.section
      }) as any);
    }
  };

  // Handle attendance status change
  const handleAttendanceChange = (roll_no: string, status: 'present' | 'absent' | 'late') => {
    if (viewMode === 'view') return; // Prevent changes in view mode

    dispatch(setAttendanceRecord({ roll_no, status }));
    // Also update local storage for recording
    setLocalAttendance(prev => ({
      ...prev,
      [roll_no]: status
    }));
  };

  // Handle mark all
  const handleMarkAll = (status: 'present' | 'absent' | 'late') => {
    if (viewMode === 'view') return; // Prevent changes in view mode

    dispatch(setAllAttendance(status));
    // Update local storage
    if (classData) {
      const newLocalAttendance: { [key: string]: string } = {};
      classData.students.forEach(student => {
        newLocalAttendance[student.roll_no] = status;
      });
      setLocalAttendance(newLocalAttendance);
    }
  };

  // Handle date change with validation
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedDate = e.target.value;
    const currentDate = getCurrentDate();

    if (selectedDate > currentDate) {
      alert('Future dates are not allowed');
      return;
    }

    dispatch(setSelectedDate(selectedDate));
  };

  // Handle hour checkbox change
  const handleHourChange = (hour: number) => {
    setSelectedHours(prev => {
      if (prev.includes(hour)) {
        return prev.filter(h => h !== hour);
      } else {
        return [...prev, hour].sort();
      }
    });
  };

  // Handle all hours checkbox
  const handleAllHoursChange = (checked: boolean) => {
    if (checked) {
      setSelectedHours([1, 2, 3, 4, 5]);
    } else {
      setSelectedHours([]);
    }
  };

  // Handle day order change
  const handleDayOrderChange = (dayOrder: number) => {
    dispatch(setSelectedDayOrder(dayOrder));
  };

  // Record attendance locally (save to localStorage or cloud storage)
  const handleRecordAttendance = async () => {
    if (!classData || !selectedClass) {
      alert('Please select a class first');
      return;
    }

    if (selectedHours.length === 0) {
      alert('Please select at least one hour');
      return;
    }

    setIsRecording(true);
    try {
      const attendanceData = {
        staffId: fixedStaffId,
        staffName: fixedStaff?.staffname,
        date: selectedDate,
        dayOrder: selectedDayOrder,
        hours: selectedHours,
        programme: selectedClass.program,
        year: selectedClass.year,
        section: selectedClass.section,
        department: selectedClass.department,
        attendance: Object.entries(attendanceRecords).map(([roll_no, status]) => ({
          roll_no,
          status
        })),
        timestamp: new Date().toISOString(),
        status: 'draft'
      };

      // Save to localStorage (you can replace this with cloud storage)
      const existingRecords = JSON.parse(localStorage.getItem('attendanceDrafts') || '[]');
      const newRecords = [...existingRecords, attendanceData];
      localStorage.setItem('attendanceDrafts', JSON.stringify(newRecords));

      // Also save to a more specific key for this session
      localStorage.setItem(`attendanceDraft_${selectedClass.id}_${selectedDate}_${selectedHours.join('_')}`,
        JSON.stringify(attendanceData));

      console.log('Attendance recorded locally:', attendanceData);
      setIsAttendanceRecorded(true);
      setRecordedAttendanceData(attendanceData);
      setViewMode('view');
      alert('Attendance recorded successfully! You can submit it later.');
    } catch (error) {
      console.error('Failed to record attendance:', error);
      alert('Failed to record attendance');
    } finally {
      setIsRecording(false);
    }
  };

  // Submit attendance to API
  const handleSubmitAttendance = async () => {
    if (!classData || !selectedClass) return;

    if (selectedHours.length === 0) {
      alert('Please select at least one hour');
      return;
    }

    setIsSubmitting(true);
    try {
      const submissionData = {
        staffId: fixedStaffId,
        date: selectedDate,
        dayOrder: selectedDayOrder,
        hours: selectedHours,
        programme: selectedClass.program,
        year: selectedClass.year,
        section: selectedClass.section,
        department: selectedClass.department,
        attendance: Object.entries(attendanceRecords).map(([roll_no, status]) => ({
          roll_no,
          status
        }))
      };

      // API call to submit attendance
      const response = await fetch('http://117.232.64.75/api/attendance/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      if (!response.ok) {
        throw new Error('Failed to submit attendance');
      }

      const result = await response.json();

      // Remove from drafts if it was saved locally
      const existingRecords = JSON.parse(localStorage.getItem('attendanceDrafts') || '[]');
      const updatedRecords = existingRecords.filter((record: any) =>
        !(record.date === selectedDate && record.hours?.join('_') === selectedHours.join('_') && record.programme === selectedClass.program)
      );
      localStorage.setItem('attendanceDrafts', JSON.stringify(updatedRecords));

      // Remove specific draft key
      localStorage.removeItem(`attendanceDraft_${selectedClass.id}_${selectedDate}_${selectedHours.join('_')}`);

      console.log('Attendance submitted successfully:', result);
      setIsAttendanceRecorded(false);
      setRecordedAttendanceData(null);
      setViewMode('edit');
      alert('Attendance submitted successfully!');

      // Reset attendance records after successful submission
      dispatch(setAllAttendance('present'));

    } catch (error) {
      console.error('Failed to submit attendance:', error);
      alert('Failed to submit attendance. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Enable editing of recorded attendance
  const handleEditAttendance = () => {
    setViewMode('edit');
  };

  // Cancel editing and revert to recorded data
  const handleCancelEdit = () => {
    if (recordedAttendanceData) {
      loadRecordedAttendance();
    }
    setViewMode('view');
  };

  // Load saved draft attendance if exists
  useEffect(() => {
    if (selectedClass && selectedDate && selectedHours.length > 0) {
      checkRecordedAttendance();
    }
  }, [selectedClass, selectedDate, selectedHours]);

  // Load recorded attendance when data is available
  useEffect(() => {
    if (isAttendanceRecorded && recordedAttendanceData && classData) {
      loadRecordedAttendance();
    }
  }, [isAttendanceRecorded, recordedAttendanceData, classData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 p-4 md:p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-8 w-64 bg-gray-200 rounded-lg" />
          <div className="grid gap-4 md:gap-6">
            <Skeleton className="h-32 w-full bg-gray-200 rounded-xl" />
            <Skeleton className="h-64 w-full bg-gray-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <Alert variant="destructive" className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="font-medium">Error: {error}</AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight bg-gradient-to-r from-gray-900 to-blue-900 bg-clip-text text-transparent">
              Staff Attendance Portal
            </h1>
            <p className="text-gray-600 text-sm md:text-base mt-2">
              Mark attendance for your scheduled classes
            </p>
          </div>

          {/* Staff Info */}
          {fixedStaff && (
            <div className="flex items-center gap-3 bg-white/80 px-4 py-3 rounded-lg border border-gray-200 shadow-sm">
              <User className="h-5 w-5 text-blue-600" />
              <div>
                <div className="font-semibold text-gray-900">{fixedStaff.salute} {fixedStaff.staffname}</div>
                <div className="text-xs text-gray-600">{fixedStaff.designation} • {fixedStaff.department}</div>
              </div>
            </div>
          )}
        </div>

        {/* Class Selection Card */}
        <Card className="border-gray-200 shadow-sm bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg md:text-xl text-gray-900">Select Class</CardTitle>
            <CardDescription className="text-gray-600">
              Choose a class from your timetable to mark attendance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Class Selection */}
              <div className="space-y-2">
                <Label htmlFor="class" className="text-sm font-semibold text-gray-700">Select Class</Label>
                <Select onValueChange={handleClassChange}>
                  <SelectTrigger className="h-11 text-sm border-gray-300 bg-white hover:bg-gray-50 transition-colors">
                    <SelectValue placeholder="Choose a class from your timetable" />
                  </SelectTrigger>
                  <SelectContent>
                    {uniqueClasses.map(cls => (
                      <SelectItem key={cls.id} value={cls.id} className="text-sm">
                        {cls.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date Selection */}
              <div className="space-y-2">
                <Label htmlFor="date" className="text-sm font-semibold text-gray-700">Attendance Date</Label>
                <Input
                  disabled={enableDate ? false : true}
                  type="date"
                  value={selectedDate}
                  onChange={handleDateChange}
                  max={getCurrentDate()} // Prevent future dates
                  className="h-11 text-sm border-gray-300 bg-white hover:bg-gray-50 transition-colors"
                />
              </div>
            </div>

            {/* Time Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
              <div className="space-y-2">
                <Label htmlFor="dayOrder" className="text-sm font-semibold text-gray-700">Day Order</Label>
                <Select value={selectedDayOrder.toString()} onValueChange={(value) => handleDayOrderChange(Number(value))}>
                  <SelectTrigger className="h-11 text-sm border-gray-300 bg-white hover:bg-gray-50 transition-colors">
                    <SelectValue placeholder="Select Day Order" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6].map(day => (
                      <SelectItem key={day} value={day.toString()} className="text-sm">
                        Day {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">Select Hours</Label>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3, 4, 5].map(hour => (
                    <div key={hour} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`hour-${hour}`}
                        checked={selectedHours.includes(hour)}
                        onChange={() => handleHourChange(hour)}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <Label htmlFor={`hour-${hour}`} className="text-sm cursor-pointer">
                        Hour {hour}
                      </Label>
                    </div>
                  ))}
                  <div className="flex items-center space-x-2 col-span-3 pt-2 border-t border-gray-200">
                    <input
                      type="checkbox"
                      id="all-hours"
                      checked={selectedHours.length === 5}
                      onChange={(e) => handleAllHoursChange(e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <Label htmlFor="all-hours" className="text-sm font-medium cursor-pointer">
                      All Hours
                    </Label>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">Quick Actions</Label>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMarkAll('present')}
                    className="flex-1 h-9 text-xs border-green-200 text-green-700 hover:bg-green-50 hover:text-green-800"
                    disabled={!classData || viewMode === 'view'}
                  >
                    Mark All Present
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMarkAll('absent')}
                    className="flex-1 h-9 text-xs border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                    disabled={!classData || viewMode === 'view'}
                  >
                    Mark All Absent
                  </Button>
                </div>
              </div>
            </div>

            {/* Selected Hours Display */}
            {selectedHours.length > 0 && (
              <div className="pt-2">
                <Label className="text-sm font-semibold text-gray-700">Selected Hours:</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedHours.map(hour => (
                    <Badge key={hour} variant="secondary" className="bg-blue-100 text-blue-800">
                      Hour {hour}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Attendance Status Alert */}
        {isAttendanceRecorded && (
          <Alert className={`border-amber-200 bg-amber-50 ${viewMode === 'view' ? 'border-blue-200 bg-blue-50' : ''}`}>
            {viewMode === 'view' ? (
              <Eye className="h-4 w-4 text-blue-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-600" />
            )}
            <AlertDescription className="flex items-center justify-between">
              <div>
                <span className="font-semibold">
                  {viewMode === 'view' ? 'Attendance Already Recorded' : 'Editing Recorded Attendance'}
                </span>
                <span className="ml-2 text-sm">
                  {viewMode === 'view'
                    ? 'Attendance has been recorded for this class. You can view or edit it.'
                    : 'You are currently editing previously recorded attendance.'}
                </span>
              </div>
              <div className="flex gap-2">
                {viewMode === 'view' ? (
                  <Button variant="outline" size="sm" onClick={handleEditAttendance} className="h-8">
                    <Eye className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" onClick={handleCancelEdit} className="h-8">
                    <EyeOff className="h-3 w-3 mr-1" />
                    Cancel Edit
                  </Button>
                )}
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Class Information */}
        {selectedClass && (
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-blue-900 flex items-center gap-2 text-base md:text-xl">
                <Users className="h-5 w-5 text-blue-600" />
                Class Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div className="bg-white/50 p-3 rounded-lg border border-blue-100">
                  <div className="font-semibold text-blue-700 text-xs uppercase tracking-wide">Program</div>
                  <div className="text-blue-900 font-medium truncate">{selectedClass.program}</div>
                </div>
                <div className="bg-white/50 p-3 rounded-lg border border-blue-100">
                  <div className="font-semibold text-blue-700 text-xs uppercase tracking-wide">Year & Section</div>
                  <div className="text-blue-900 font-medium">Year {selectedClass.year} - {selectedClass.section}</div>
                </div>
                <div className="bg-white/50 p-3 rounded-lg border border-blue-100">
                  <div className="font-semibold text-blue-700 text-xs uppercase tracking-wide">Department</div>
                  <div className="text-blue-900 font-medium truncate">{selectedClass.department}</div>
                </div>
                <div className="bg-white/50 p-3 rounded-lg border border-blue-100">
                  <div className="font-semibold text-blue-700 text-xs uppercase tracking-wide">Shift</div>
                  <div className="text-blue-900 font-medium">{selectedClass.shift}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Student Attendance Section */}
        {classData && filteredStudents.length > 0 ? (
          <Card className="border-gray-200 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg md:text-xl text-gray-900">
                    Student Attendance {viewMode === 'view' && '(View Mode)'}
                  </CardTitle>
                  <CardDescription className="text-gray-600">
                    {selectedDate} • Day Order {selectedDayOrder} • Hours: {selectedHours.join(', ')}
                    {isAttendanceRecorded && (
                      <span className="ml-2 text-amber-600 font-medium">
                        • {viewMode === 'view' ? 'Recorded' : 'Editing'}
                      </span>
                    )}
                  </CardDescription>
                </div>

                {/* Search and Summary */}
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search students..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-9 pl-10 text-sm border-gray-300 bg-white hover:bg-gray-50 transition-colors w-48 md:w-64"
                    />
                  </div>

                  {/* Summary Badges */}
                  <div className="flex flex-wrap gap-2">
                    <div className="flex items-center gap-2 bg-green-50 px-3 py-1.5 rounded-lg border border-green-200">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                      <span className="text-xs font-semibold text-green-700">Present: {attendanceSummary.present}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-red-50 px-3 py-1.5 rounded-lg border border-red-200">
                      <AlertCircle className="h-3 w-3 text-red-600" />
                      <span className="text-xs font-semibold text-red-700">Absent: {attendanceSummary.absent}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                      <Clock className="h-3 w-3 text-amber-600" />
                      <span className="text-xs font-semibold text-amber-700">Late: {attendanceSummary.late}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Mobile View - Single Column */}
              <div className="lg:hidden space-y-3 max-h-[600px] overflow-y-auto pr-2">
                {filteredStudents.map((student: Student) => {
                  const currentStatus = attendanceRecords[student.roll_no] || 'present';
                  const StatusIcon = STATUS_CONFIG[currentStatus]?.icon || User;
                  const config = STATUS_CONFIG[currentStatus];

                  return (
                    <div
                      key={student.roll_no}
                      onClick={() => {
                        if (viewMode === 'view') return;
                        const nextStatus =
                          currentStatus === 'present' ? 'absent' :
                            currentStatus === 'absent' ? 'late' : 'present';
                        handleAttendanceChange(student.roll_no.toString(), nextStatus);
                      }}
                      className={`
                        flex items-center gap-4 w-full p-4 border-2 rounded-xl transition-all duration-200 
                        ${viewMode === 'view' ? 'cursor-default' : 'cursor-pointer active:scale-98'}
                        shadow-sm hover:shadow-md
                        ${config?.borderColor || 'border-gray-200'}
                        ${config?.bgColor || 'bg-white hover:bg-gray-50'}
                        ${viewMode === 'edit' ? 'hover:scale-105' : ''}
                      `}
                    >
                      {/* Left Side - Avatar */}
                      <div className="relative flex-shrink-0">
                        <Avatar className="h-14 w-14 border-2 border-white shadow-md">
                          <AvatarImage src={`http://117.232.64.75/photos/uploads/${student.roll_no}`} />
                          <AvatarFallback className="text-xs font-semibold bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700">
                            {student.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        {/* Status Dot */}
                        <div className={`
                          absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white
                          ${currentStatus === 'present' ? 'bg-green-500' :
                            currentStatus === 'absent' ? 'bg-red-500' :
                              'bg-amber-500'}
                        `} />
                      </div>

                      {/* Middle - Student Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col">
                          {/* Name */}
                          <div className="font-semibold text-gray-900 text-sm md:text-base truncate">
                            {student.name}
                          </div>

                          {/* Roll No and Batch */}
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs md:text-sm text-gray-600 font-medium">
                              #{student.roll_no}
                            </span>
                            <span className="text-xs text-gray-500">•</span>
                            <span className="text-xs md:text-sm text-gray-500 truncate">
                              {student.batch}
                            </span>
                          </div>

                          {/* Status Badge */}
                          <div className="mt-2">
                            <Badge
                              variant={config?.variant || 'outline'}
                              className="flex items-center gap-1 px-2 py-1 text-xs font-semibold w-fit"
                            >
                              <StatusIcon className="h-3 w-3" />
                              <span className="capitalize">{currentStatus}</span>
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {/* Right Side - Next Status Hint (only in edit mode) */}
                      {viewMode === 'edit' && (
                        <div className="flex-shrink-0 text-right min-w-[100px]">
                          <div className="text-xs text-gray-500 mb-1">Click for</div>
                          <Badge variant="outline" className="text-xs bg-white">
                            {currentStatus === 'present' ? 'Absent' :
                              currentStatus === 'absent' ? 'Late' : 'Present'}
                          </Badge>
                        </div>
                      )}

                      {/* View Mode Indicator */}
                      {viewMode === 'view' && (
                        <div className="flex-shrink-0 text-right min-w-[100px]">
                          <div className="text-xs text-gray-500 mb-1">Status</div>
                          <Badge variant="secondary" className="text-xs">
                            {currentStatus === 'present' ? 'Present' :
                              currentStatus === 'absent' ? 'Absent' : 'Late'}
                          </Badge>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Desktop View - Three Column Grid */}
              <div className="hidden lg:grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[600px] overflow-y-auto pr-2">
                {filteredStudents.map((student: Student) => {
                  const currentStatus = attendanceRecords[student.roll_no] || 'present';
                  const StatusIcon = STATUS_CONFIG[currentStatus]?.icon || User;
                  const config = STATUS_CONFIG[currentStatus];

                  return (
                    <div
                      key={student.roll_no}
                      onClick={() => {
                        if (viewMode === 'view') return;
                        const nextStatus =
                          currentStatus === 'present' ? 'absent' :
                            currentStatus === 'absent' ? 'late' : 'present';
                        handleAttendanceChange(student.roll_no.toString(), nextStatus);
                      }}
                      className={`
                        flex items-center gap-4 w-full p-4 border-2 rounded-xl transition-all duration-200 
                        ${viewMode === 'view' ? 'cursor-default' : 'cursor-pointer active:scale-98'}
                        shadow-sm hover:shadow-md
                        ${config?.borderColor || 'border-gray-200'}
                        ${config?.bgColor || 'bg-white hover:bg-gray-50'}
                        ${viewMode === 'edit' ? 'hover:scale-105' : ''}
                        h-24
                      `}
                    >
                      {/* Left Side - Avatar */}
                      <div className="relative flex-shrink-0">
                        <Avatar className="h-12 w-12 border-2 border-white shadow-md">
                          <AvatarImage src={`http://117.232.64.75/photos/uploads/${student.roll_no}`} />
                          <AvatarFallback className="text-xs font-semibold bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700">
                            {student.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        {/* Status Dot */}
                        <div className={`
                          absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white
                          ${currentStatus === 'present' ? 'bg-green-500' :
                            currentStatus === 'absent' ? 'bg-red-500' :
                              'bg-amber-500'}
                        `} />
                      </div>

                      {/* Middle - Student Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col">
                          {/* Name */}
                          <div className="font-semibold text-gray-900 text-sm truncate">
                            {student.name}
                          </div>

                          {/* Roll No and Batch */}
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-600 font-medium">
                              #{student.roll_no}
                            </span>
                            <span className="text-xs text-gray-500">•</span>
                            <span className="text-xs text-gray-500 truncate">
                              {student.batch}
                            </span>
                          </div>

                          {/* Status Badge */}
                          <div className="mt-2">
                            <Badge
                              variant={config?.variant || 'outline'}
                              className="flex items-center gap-1 px-2 py-1 text-xs font-semibold w-fit"
                            >
                              <StatusIcon className="h-3 w-3" />
                              <span className="capitalize">{currentStatus}</span>
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {/* Right Side - Next Status Hint (only in edit mode) */}
                      {viewMode === 'edit' && (
                        <div className="flex-shrink-0 text-right min-w-[80px]">
                          <div className="text-xs text-gray-500 mb-1">Click for</div>
                          <Badge variant="outline" className="text-xs bg-white">
                            {currentStatus === 'present' ? 'Absent' :
                              currentStatus === 'absent' ? 'Late' : 'Present'}
                          </Badge>
                        </div>
                      )}

                      {/* View Mode Indicator */}
                      {viewMode === 'view' && (
                        <div className="flex-shrink-0 text-right min-w-[80px]">
                          <div className="text-xs text-gray-500 mb-1">Status</div>
                          <Badge variant="secondary" className="text-xs">
                            {currentStatus === 'present' ? 'Present' :
                              currentStatus === 'absent' ? 'Absent' : 'Late'}
                          </Badge>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 mt-6 border-t border-gray-200">
                {viewMode === 'edit' ? (
                  <>
                    <Button
                      onClick={handleRecordAttendance}
                      disabled={isRecording || attendanceLoading || selectedHours.length === 0}
                      variant="outline"
                      size="lg"
                      className="border-blue-200 text-blue-700 hover:bg-blue-50 hover:text-blue-800 font-semibold transition-all duration-300 min-w-full sm:min-w-48 h-12"
                    >
                      {isRecording ? (
                        <>
                          <Clock className="h-5 w-5 animate-spin mr-2" />
                          <span>Recording...</span>
                        </>
                      ) : (
                        <>
                          <Save className="h-5 w-5 mr-2" />
                          <span>Record Attendance</span>
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={handleSubmitAttendance}
                      disabled={isSubmitting || attendanceLoading || selectedHours.length === 0}
                      size="lg"
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 min-w-full sm:min-w-48 h-12"
                    >
                      {isSubmitting ? (
                        <>
                          <Clock className="h-5 w-5 animate-spin mr-2" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-5 w-5 mr-2" />
                          <span>Submit Attendance</span>
                        </>
                      )}
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={handleEditAttendance}
                    variant="outline"
                    size="lg"
                    className="border-amber-200 text-amber-700 hover:bg-amber-50 hover:text-amber-800 font-semibold transition-all duration-300 min-w-full sm:min-w-48 h-12"
                  >
                    <Eye className="h-5 w-5 mr-2" />
                    <span>Edit Attendance</span>
                  </Button>
                )}
              </div>

              {/* Quick Actions */}
              {viewMode === 'edit' && (
                <div className="bg-gray-50/80 p-4 rounded-lg border border-gray-200 mt-4">
                  <Label className="text-sm font-semibold text-gray-700 mb-3 block">Quick Mark All</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMarkAll('present')}
                      className="h-9 text-xs border-green-200 text-green-700 hover:bg-green-50 hover:text-green-800"
                      disabled={!classData}
                    >
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      All Present
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMarkAll('absent')}
                      className="h-9 text-xs border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                      disabled={!classData}
                    >
                      <AlertCircle className="h-3 w-3 mr-1" />
                      All Absent
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ) : selectedClass ? (
          <Card className="border-gray-200 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Users className="h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2 text-center">
                {attendanceLoading ? 'Loading Students...' : 'No Students Found'}
              </h3>
              <p className="text-gray-500 text-center max-w-md">
                {attendanceLoading
                  ? 'Please wait while we fetch student data...'
                  : 'No students found for the selected class or search criteria.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-gray-200 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <BookOpen className="h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2 text-center">No Class Selected</h3>
              <p className="text-gray-500 text-center max-w-md">
                Please select a class from your timetable to mark attendance.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Error Display */} 
        {attendanceError && (
          <Alert variant="destructive" className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="font-medium">Error: {attendanceError}</AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
};

export default StaffAttendance;
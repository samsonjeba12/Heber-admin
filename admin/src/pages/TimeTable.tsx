/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import {
  fetchTimetableData,
  setSelectedDepartment,
  setSelectedProgram,
  setSelectedYear,
  setSelectedSection,
  clearError,
  selectCourses,
  selectStaff,
  selectDepartments,
  selectPrograms,
  selectLoading,
  selectError,
  selectSelectedDepartment,
  selectSelectedProgram,
  selectSelectedYear,
  selectSelectedSection,
  selectFilteredTimetable,
  type Course,
  type Staff,
} from '@/features/timetable/timetableSlice';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { TimetableModal } from './TimetableModal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface ModalData {
  dayOrder: number;
  hour: number;
  paperCode: string;
  paperTitle: string;
  paperType: string;
  staffid: string;
  staffName: string;
}

// Session storage keys
const STORAGE_KEYS = {
  DEPARTMENT: 'timetable_selectedDepartment',
  PROGRAM: 'timetable_selectedProgram',
  YEAR: 'timetable_selectedYear',
  SECTION: 'timetable_selectedSection',
};

export const Timetable = () => {
  const dispatch = useAppDispatch();

  // Select data from Redux store
  const courses = useAppSelector(selectCourses);
  const staff = useAppSelector(selectStaff);
  const departments = useAppSelector(selectDepartments);
  const programs = useAppSelector(selectPrograms);
  const loading = useAppSelector(selectLoading);
  const error = useAppSelector(selectError);
  const selectedDepartment = useAppSelector(selectSelectedDepartment);
  const selectedProgram = useAppSelector(selectSelectedProgram);
  const selectedYear = useAppSelector(selectSelectedYear);
  const selectedSection = useAppSelector(selectSelectedSection);
  const timetableData = useAppSelector(selectFilteredTimetable);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalData, setModalData] = useState<ModalData>({
    dayOrder: 0,
    hour: 0,
    paperCode: '',
    paperTitle: '',
    paperType: '',
    staffid: '',
    staffName: '',
  });

  // Save filter data to session storage whenever it changes
  useEffect(() => {
    if (selectedDepartment) {
      sessionStorage.setItem(STORAGE_KEYS.DEPARTMENT, selectedDepartment);
    }
    if (selectedProgram) {
      sessionStorage.setItem(STORAGE_KEYS.PROGRAM, selectedProgram);
    }
    if (selectedYear) {
      sessionStorage.setItem(STORAGE_KEYS.YEAR, selectedYear.toString());
    }
    if (selectedSection) {
      sessionStorage.setItem(STORAGE_KEYS.SECTION, selectedSection);
    }
  }, [selectedDepartment, selectedProgram, selectedYear, selectedSection]);

  // Load filter data from session storage on component mount
  useEffect(() => {
    const savedDepartment = sessionStorage.getItem(STORAGE_KEYS.DEPARTMENT);
    const savedProgram = sessionStorage.getItem(STORAGE_KEYS.PROGRAM);
    const savedYear = sessionStorage.getItem(STORAGE_KEYS.YEAR);
    const savedSection = sessionStorage.getItem(STORAGE_KEYS.SECTION);

    if (savedDepartment) {
      dispatch(setSelectedDepartment(savedDepartment));
    }
    if (savedProgram) {
      dispatch(setSelectedProgram(savedProgram));
    }
    if (savedYear) {
      dispatch(setSelectedYear(Number(savedYear)));
    }
    if (savedSection) {
      dispatch(setSelectedSection(savedSection));
    }

    // Fetch timetable data after loading saved filters
    dispatch(fetchTimetableData());
  }, [dispatch]);

  // Helper function to get course details by course code
  const getCourseDetails = (courseCode: string): Course | undefined => {
    if (!courses || !Array.isArray(courses)) return undefined;

    return courses.find(course =>
      course.Course_code === courseCode ||
      course.paper_code === courseCode
    );
  };

  // Helper function to get staff details by staff ID
  const getStaffDetails = (staffId: string): Staff | undefined => {
    if (!staff || !Array.isArray(staff)) return undefined;

    return staff.find(staffMember =>
      staffMember.staffid === staffId ||
      staffMember.alt_staffid === staffId
    );
  };

  // Handle cell click to open modal
  const handleCellClick = (dayOrder: number, hour: number, currentData: any) => {
    setModalData({
      dayOrder,
      hour,
      paperCode: currentData.paperCode || '',
      paperTitle: currentData.paperTitle || '',
      paperType: currentData.paperType || '',
      staffid: currentData.staffid || '',
      staffName: currentData.staffName || '',
    });
    setIsModalOpen(true);
  };

  // Enhanced timetable display with course and staff details
  const renderTimetableCell = (classInfo: any, dayOrder: number, hour: number) => {
    const isEmpty = !classInfo || !classInfo.paperCode || classInfo.paperCode === '';

    if (isEmpty) {
      return (
        <div
          className="p-2 rounded-md border-2 border-dashed border-gray-300 hover:bg-gray-50 transition-colors cursor-pointer min-h-[100px] flex items-center justify-center"
          onClick={() => handleCellClick(dayOrder, hour, {
            paperCode: '',
            paperTitle: '',
            paperType: '',
            staffid: '',
            staffName: '',
          })}
        >
          <span className="text-gray-400 text-sm">Click to add</span>
        </div>
      );
    }

    const courseDetails = getCourseDetails(classInfo.paperCode);
    const staffDetails = getStaffDetails(classInfo.staffid);

    return (
      <div
        className="bg-blue-50 p-3 rounded-md border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer min-h-[100px]"
        onClick={() => handleCellClick(dayOrder, hour, classInfo)}
      >
        <div className="font-medium text-blue-800 text-sm leading-tight">
          {courseDetails?.Course_title || courseDetails?.paper_title || classInfo.paperTitle}
        </div>
        <div className="text-xs text-gray-600 mt-1">
          {classInfo.paperCode}
          {courseDetails?.Course_type || courseDetails?.paper_type || classInfo.paperType ? (
            <span> • {courseDetails?.Course_type || courseDetails?.paper_type || classInfo.paperType}</span>
          ) : null}
        </div>
        <div className="text-xs text-gray-700 mt-2 font-medium">
          {staffDetails?.staffname || classInfo.staffName || 'Staff not assigned'}
        </div>
        {staffDetails && (
          <div className="text-xs text-gray-500 mt-1">
            {staffDetails.designation}
          </div>
        )}
      </div>
    );
  };

  // Get available programs, years, and sections based on selected department
  const availablePrograms = selectedDepartment
    ? departments.find(d => d.department_name === selectedDepartment)?.programs || []
    : [];

  const availableYears = selectedProgram
    ? availablePrograms.find(p => p.program_id === selectedProgram)?.years || []
    : [];

  const availableSections = selectedYear
    ? availableYears.find(y => y.year === selectedYear)?.sections || []
    : [];

  // Debug function to check department data structure


  // Clear all filters function
  const clearAllFilters = () => {
    dispatch(setSelectedDepartment(''));
    dispatch(setSelectedProgram(''));
    dispatch(setSelectedYear(0));
    dispatch(setSelectedSection(''));

    // Clear session storage
    sessionStorage.removeItem(STORAGE_KEYS.DEPARTMENT);
    sessionStorage.removeItem(STORAGE_KEYS.PROGRAM);
    sessionStorage.removeItem(STORAGE_KEYS.YEAR);
    sessionStorage.removeItem(STORAGE_KEYS.SECTION);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <span className="ml-3 text-gray-600">Loading timetable data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
        <h3 className="text-lg font-medium text-red-800 mb-2">Error</h3>
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={() => {
            dispatch(clearError());
            dispatch(fetchTimetableData());
          }}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="p-2 max-w-9xl mx-auto">


      {/* Filters */}
      {/* Filters */}
      <Card className="p-6 mb-6">
        <div className="flex justify-between items-center mb-6">
          <CardTitle className="text-lg">Filter Timetable</CardTitle>
          {(selectedDepartment || selectedProgram || selectedYear || selectedSection) && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearAllFilters}
              className="h-8 px-3 text-xs"
            >
              Clear Filters
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Department Dropdown */}
          <div className="space-y-2">
            <Label htmlFor="department-select">Department</Label>
            <Select
              value={selectedDepartment}
              onValueChange={(value) => dispatch(setSelectedDepartment(value))}
            >
              <SelectTrigger id="department-select" className="w-full">
                <SelectValue placeholder="Select Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Select Department</SelectItem>
                {Array.isArray(departments) && departments.map(dept => (
                  <SelectItem key={dept._id} value={dept.department_name}>
                    {dept.department_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Program Dropdown */}
          <div className="space-y-2">
            <Label htmlFor="program-select">Program</Label>
            <Select
              value={selectedProgram}
              onValueChange={(value) => dispatch(setSelectedProgram(value))}
              disabled={!selectedDepartment}
            >
              <SelectTrigger id="program-select" className="w-full">
                <SelectValue placeholder="Select Program" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Select Program</SelectItem>
                {availablePrograms.map(prog => (
                  <SelectItem key={prog._id} value={prog.program_id}>
                    {prog.program_name} ({prog.program_id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Year Dropdown */}
          <div className="space-y-2">
            <Label htmlFor="year-select">Year</Label>
            <Select
              value={selectedYear?.toString() || "none"}
              onValueChange={(value) => dispatch(setSelectedYear(value === "none" ? 0 : Number(value)))}
              disabled={!selectedProgram}
            >
              <SelectTrigger id="year-select" className="w-full">
                <SelectValue placeholder="Select Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Select Year</SelectItem>
                {availableYears.map(yr => (
                  <SelectItem key={yr._id} value={yr.year.toString()}>
                    Year {yr.year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Section Dropdown */}
          <div className="space-y-2">
            <Label htmlFor="section-select">Section</Label>
            <Select
              value={selectedSection}
              onValueChange={(value) => dispatch(setSelectedSection(value))}
              disabled={!selectedYear}
            >
              <SelectTrigger id="section-select" className="w-full">
                <SelectValue placeholder="Select Section" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Select Section</SelectItem>
                {availableSections.map(sec => (
                  <SelectItem key={sec._id} value={sec.section_name}>
                    {sec.section_name} ({sec.section_shift})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>




      {/* Timetable Display */}
      {timetableData && timetableData.length > 0 ? (
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">
            Timetable for {selectedDepartment} - {selectedProgram} - Year {selectedYear} - {selectedSection}
          </h2>

          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="py-3 px-4 border-b border-gray-300 font-semibold text-left min-w-[120px]">Day Order</th>
                  {[1, 2, 3, 4, 5].map(hour => (
                    <th key={hour} className="py-3 px-4 border-b border-gray-300 font-semibold text-center min-w-[200px]">
                      Hour {hour}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timetableData.map((day: any) => (
                  <tr key={day._id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4 border-b border-gray-200 font-medium">Day {day.dayOrder}</td>
                    {[1, 2, 3, 4, 5].map(hour => {
                      const classInfo = day.hours?.find((h: any) => h.hour === hour);
                      return (
                        <td key={hour} className="py-3 px-4 border-b border-gray-200">
                          {renderTimetableCell(classInfo, day.dayOrder, hour)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 p-8 rounded-lg text-center">
          <p className="text-gray-500">
            {selectedDepartment && selectedProgram && selectedYear && selectedSection
              ? 'No timetable data available for the selected filters'
              : 'Select all filters to view timetable'
            }
          </p>
        </div>
      )}

      {/* Statistics */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="font-semibold text-gray-700">Total Courses</h3>
          <p className="text-2xl font-bold text-blue-600">{Array.isArray(courses) ? courses.length : 0}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="font-semibold text-gray-700">Total Staff</h3>
          <p className="text-2xl font-bold text-green-600">{Array.isArray(staff) ? staff.length : 0}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="font-semibold text-gray-700">Departments</h3>
          <p className="text-2xl font-bold text-purple-600">{Array.isArray(departments) ? departments.length : 0}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="font-semibold text-gray-700">Programs</h3>
          <p className="text-2xl font-bold text-orange-600">{Array.isArray(programs) ? programs.length : 0}</p>
        </div>
      </div>

      {/* Timetable Modal */}
      <TimetableModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        dayOrder={modalData.dayOrder}
        hour={modalData.hour}
        initialData={modalData}
        departmentName={selectedDepartment}
        programId={selectedProgram}
        year={selectedYear}
        sectionName={selectedSection}
      />
    </div>
  );
};
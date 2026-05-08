/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import {
  fetchStaffTimetableData,
  setSelectedStaff,
  clearSelectedStaff,
  clearError,
  selectStaff,
  selectLoading,
  selectError,
  selectSelectedStaff,
  selectStaffTimetableGrid,
} from '@/features/timetable/stafftimetableSlice';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

// shadcn/ui components
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

// Session storage keys
const STORAGE_KEYS = {
  DEPARTMENT: 'staffTimetable_selectedDepartment',
  STAFF: 'staffTimetable_selectedStaff',
};

export const StaffTimetable = () => {
  const dispatch = useAppDispatch();
  
  // Select data from Redux store
  const staff = useAppSelector(selectStaff);
  const loading = useAppSelector(selectLoading);
  const error = useAppSelector(selectError);
  const selectedStaff = useAppSelector(selectSelectedStaff);
  const timetableGrid = useAppSelector(selectStaffTimetableGrid);

  // Local state for department filter
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');

  // Filter staff by selected department - but show ALL classes for selected staff
  const filteredStaff = selectedDepartment
    ? staff.filter(staffMember => 
        staffMember.department.toLowerCase().includes(selectedDepartment.toLowerCase()) ||
        selectedDepartment.toLowerCase().includes(staffMember.department.toLowerCase())
      )
    : staff;

  // Save filters to session storage
  useEffect(() => {
    if (selectedDepartment) {
      sessionStorage.setItem(STORAGE_KEYS.DEPARTMENT, selectedDepartment);
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.DEPARTMENT);
    }
    
    if (selectedStaff) {
      sessionStorage.setItem(STORAGE_KEYS.STAFF, selectedStaff.staffid);
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.STAFF);
    }
  }, [selectedDepartment, selectedStaff]);

  // Load filters from session storage on component mount
  useEffect(() => {
    const savedDepartment = sessionStorage.getItem(STORAGE_KEYS.DEPARTMENT);

    if (savedDepartment) {
      setSelectedDepartment(savedDepartment);
    }

    // Fetch timetable data first
    dispatch(fetchStaffTimetableData());
  }, [dispatch]);

  // Set selected staff after data is loaded
  useEffect(() => {
    if (staff.length > 0) {
      const savedStaffId = sessionStorage.getItem(STORAGE_KEYS.STAFF);
      if (savedStaffId) {
        const staffMember = staff.find(s => s.staffid === savedStaffId);
        if (staffMember) {
          dispatch(setSelectedStaff(staffMember));
        }
      }
    }
  }, [dispatch, staff]);

  const handleDepartmentChange = (value: string) => {
    setSelectedDepartment(value);
    // Clear selected staff when department changes
    dispatch(clearSelectedStaff());
  };

  const handleStaffChange = (value: string) => {
    if (value === 'clear') {
      dispatch(clearSelectedStaff());
    } else {
      const staffMember = filteredStaff.find(s => s.staffid === value);
      dispatch(setSelectedStaff(staffMember || null));
    }
  };

  const clearAllFilters = () => {
    setSelectedDepartment('');
    dispatch(clearSelectedStaff());
    sessionStorage.removeItem(STORAGE_KEYS.DEPARTMENT);
    sessionStorage.removeItem(STORAGE_KEYS.STAFF);
  };

  // Changed from day names to Day 1-6
  const getDayDisplay = (dayOrder: number): string => {
    return `Day ${dayOrder}`;
  };

  // Get unique departments from staff
  const uniqueDepartments = [...new Set(staff.map(staffMember => staffMember.department))].sort();

  // Render timetable cell content - Updated order: Class Section, Department, Paper Title
  const renderTimetableCell = (classes: any[]) => {
    if (!classes || classes.length === 0) {
      return (
        <div className="p-2 rounded-md border-2 border-dashed border-gray-300 bg-gray-50 min-h-[80px] flex items-center justify-center">
          <span className="text-gray-400 text-xs">No Class</span>
        </div>
      );
    }

    return (
      <div className="space-y-1 min-h-[80px]">
        {classes.map((classItem, index) => (
          <div
            key={index}
            className="bg-blue-50 p-2 rounded-md border border-blue-200 text-xs"
          >
            {/* Class Section - First */}
            <div className="font-medium text-blue-800 leading-tight">
              {classItem.program} - Year : {classItem.year} Section : {classItem.section}
            </div>
            
            {/* Department - Second */}
            <div className="text-gray-600 mt-1">
              {classItem.department}
            </div>
            
            {/* Paper Title - Last */}
            <div className="text-gray-500 font-medium mt-1">
              {classItem.paperTitle}
            </div>
            
            {/* Additional details */}
            <div className="text-gray-400 text-xs mt-1">
              {classItem.shift} • {classItem.paperCode}
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button
          onClick={() => {
            dispatch(clearError());
            dispatch(fetchStaffTimetableData());
          }}
          className="mt-4"
        >
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 space-y-6">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Staff Timetable</h1>
        <p className="text-muted-foreground">
          View teaching schedule for staff members - Shows ALL classes regardless of department
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Select Staff Member</CardTitle>
              <CardDescription>
                Choose department first, then select staff member to view ALL their classes
              </CardDescription>
            </div>
            {(selectedDepartment || selectedStaff) && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearAllFilters}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Department Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Filter by Department</label>
              <Select value={selectedDepartment} onValueChange={handleDepartmentChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select department to filter staff" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {uniqueDepartments.map(dept => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Staff Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Staff Member</label>
              <Select 
                value={selectedStaff?.staffid || 'clear'} 
                onValueChange={handleStaffChange}
                disabled={!selectedDepartment && uniqueDepartments.length > 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder={
                    selectedDepartment 
                      ? "Select staff member" 
                      : "Select department first"
                  } />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="clear">Select a staff member</SelectItem>
                  {filteredStaff.map((staffMember) => (
                    <SelectItem key={staffMember._id} value={staffMember.staffid}>
                      {staffMember.salute} {staffMember.staffname} - {staffMember.department}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedDepartment && filteredStaff.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No staff members found in {selectedDepartment}
                </p>
              )}
            </div>
          </div>

          {/* Statistics */}
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-muted p-3 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{staff.length}</div>
              <div className="text-sm text-muted-foreground">Total Staff</div>
            </div>
            <div className="bg-muted p-3 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{uniqueDepartments.length}</div>
              <div className="text-sm text-muted-foreground">Departments</div>
            </div>
            <div className="bg-muted p-3 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{filteredStaff.length}</div>
              <div className="text-sm text-muted-foreground">
                {selectedDepartment ? 'Filtered Staff' : 'Available Staff'}
              </div>
            </div>
            <div className="bg-muted p-3 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {selectedStaff ? timetableGrid?.dayOrders.reduce((total, dayOrder) => {
                  return total + (timetableGrid?.hours?.reduce((dayTotal, hour) => {
                    return dayTotal + (timetableGrid?.grid[dayOrder]?.[hour]?.length || 0);
                  }, 0) || 0);
                }, 0) || 0 : 0}
              </div>
              <div className="text-sm text-muted-foreground">Total Classes</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedStaff && (
        <div className="space-y-6">
          {/* Staff Information */}
          <Card>
            <CardHeader>
              <CardTitle>Staff Information</CardTitle>
              <CardDescription>
                Showing ALL classes taught by this staff member across ALL departments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div>
                    <span className="font-semibold">Name:</span>{' '}
                    {selectedStaff.salute} {selectedStaff.staffname}
                  </div>
                  <div>
                    <span className="font-semibold">Staff ID:</span>{' '}
                    {selectedStaff.staffid}
                  </div>
                  <div>
                    <span className="font-semibold">Department:</span>{' '}
                    {selectedStaff.department}
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <span className="font-semibold">Designation:</span>{' '}
                    {selectedStaff.designation}
                  </div>
                  <div>
                    <span className="font-semibold">Email:</span>{' '}
                    {selectedStaff.email}
                  </div>
                  <div>
                    <span className="font-semibold">Phone:</span>{' '}
                    {selectedStaff.phones.join(', ')}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timetable Grid */}
          {timetableGrid && (
            <Card>
              <CardHeader>
                <CardTitle>
                  Teaching Schedule - {selectedStaff.salute} {selectedStaff.staffname}
                </CardTitle>
                <CardDescription> 
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[120px]">Day / Hour</TableHead>
                        {timetableGrid.hours.map(hour => (
                          <TableHead key={hour} className="text-center min-w-[150px]">
                            <Badge variant="secondary">Hour {hour}</Badge>
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {timetableGrid.dayOrders.map(dayOrder => (
                        <TableRow key={dayOrder}>
                          <TableCell className="font-medium">
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              {getDayDisplay(dayOrder)}
                            </Badge>
                          </TableCell>
                          {timetableGrid.hours.map(hour => (
                            <TableCell key={hour}>
                              {renderTimetableCell(timetableGrid.grid[dayOrder][hour])}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Class List Summary */}
          {timetableGrid && (
            <Card>
              <CardHeader>
                <CardTitle>Class Summary</CardTitle>
                <CardDescription>
                  Detailed breakdown of teaching schedule across all departments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {timetableGrid.dayOrders.map(dayOrder => {
                    const dayClasses = timetableGrid.hours.flatMap(hour => 
                      timetableGrid.grid[dayOrder][hour]
                    );
                    
                    if (dayClasses.length === 0) return null;

                    return (
                      <div key={dayOrder} className="border rounded-lg p-4">
                        <h4 className="font-semibold mb-3 flex items-center gap-2">
                          <Badge variant="outline" className="bg-blue-50 text-blue-700">
                            {getDayDisplay(dayOrder)}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            ({dayClasses.length} classes)
                          </span>
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {timetableGrid.hours.map(hour => {
                            const classes = timetableGrid.grid[dayOrder][hour];
                            if (classes.length === 0) return null;
                            
                            return (
                              <div key={hour} className="bg-blue-50 p-3 rounded-md border border-blue-200">
                                <div className="font-medium text-blue-800 flex items-center gap-2">
                                  <Badge variant="secondary" className="text-xs">
                                    Hour {hour}
                                  </Badge>
                                  <span className="text-xs text-blue-600">
                                    ({classes.length} class{classes.length > 1 ? 'es' : ''})
                                  </span>
                                </div>
                                {classes.map((classItem, index) => (
                                  <div key={index} className="text-sm mt-2 space-y-1">
                                    {/* Updated order: Class Section, Department, Paper Title */}
                                    <div className="font-medium text-blue-700">
                                      {classItem.program} - Year {classItem.year} Section {classItem.section}
                                    </div>
                                    <div className="text-gray-600">
                                      {classItem.department}
                                    </div>
                                    <div className="font-medium">
                                      {classItem.paperTitle}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                      {classItem.paperCode} • {classItem.paperType} • {classItem.shift}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {!selectedStaff && staff.length > 0 && (
        <Card>
          <CardContent className="py-8">
            <div className="text-center text-muted-foreground">
              {selectedDepartment 
                ? `Select a staff member from ${selectedDepartment} to view ALL their classes across departments.`
                : 'Select a department first, then choose a staff member to view their timetable.'
              }
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
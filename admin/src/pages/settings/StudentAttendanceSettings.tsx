/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CalendarIcon,
  RefreshCwIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  Loader2Icon,
  UsersIcon,
  CalendarDaysIcon,
  FileTextIcon,
  XCircleIcon,
  BellIcon,
} from "lucide-react";

const APPURL = 'http://117.232.64.75/api';

// Define TypeScript interfaces
interface Semester {
  startDate: string;
  endDate: string;
}

interface AcademicYear {
  _id: string;
  academicYear: string;
  sem_odd: Semester;
  sem_even: Semester;
}

interface OperationStatus {
  loading: boolean;
  success: boolean;
  message: string;
}

// Custom toast notification component
const CustomToast = ({ 
  message, 
  type = 'success',
  onClose 
}: { 
  message: string; 
  type?: 'success' | 'error' | 'warning';
  onClose: () => void;
}) => {
  const bgColor = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    warning: 'bg-yellow-50 border-yellow-200'
  }[type];

  const textColor = {
    success: 'text-green-800',
    error: 'text-red-800',
    warning: 'text-yellow-800'
  }[type];

  const icon = {
    success: <CheckCircleIcon className="h-4 w-4" />,
    error: <XCircleIcon className="h-4 w-4" />,
    warning: <BellIcon className="h-4 w-4" />
  }[type];

  return (
    <div className={`fixed top-4 right-4 z-50 border rounded-lg p-4 ${bgColor} ${textColor} shadow-lg max-w-md`}>
      <div className="flex items-start gap-3">
        {icon}
        <div className="flex-1">
          <p className="text-sm font-medium">{message}</p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600"
        >
          <XCircleIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

const StudentAttendanceSettings = () => {
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [yearLoading, setYearLoading] = useState<boolean>(true);
  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'warning';
  }>({
    show: false,
    message: '',
    type: 'success'
  });
  
  const [operationStatus, setOperationStatus] = useState({
    initialize: { loading: false, success: false, message: '' } as OperationStatus,
    syncData: { loading: false, success: false, message: '' } as OperationStatus,
    syncSemester: { loading: false, success: false, message: '' } as OperationStatus
  });

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  // Hide toast
  const hideToast = () => {
    setToast(prev => ({ ...prev, show: false }));
  };

  // Fetch academic years on component mount
  useEffect(() => {
    const fetchAcademicYears = async () => {
      try {
        setYearLoading(true);
        const response = await axios.get(`${APPURL}/academic_calendar/`);
        
        if (response.data.success) {
          setAcademicYears(response.data.data);
          if (response.data.data.length > 0 && !selectedYear) {
            setSelectedYear(response.data.data[0].academicYear);
          }
        }
      } catch (error: any) {
        console.error('Error fetching academic years:', error);
        showToast('Failed to fetch academic years', 'error');
      } finally {
        setYearLoading(false);
      }
    };

    fetchAcademicYears();
  }, [selectedYear]);

  const fetchAcademicYears = async () => {
    try {
      setYearLoading(true);
      const response = await axios.get(`${APPURL}/academic_calendar/`);
      
      if (response.data.success) {
        setAcademicYears(response.data.data);
        if (response.data.data.length > 0 && !selectedYear) {
          setSelectedYear(response.data.data[0].academicYear);
        }
      }
    } catch (error: any) {
      console.error('Error fetching academic years:', error);
      showToast('Failed to fetch academic years', 'error');
    } finally {
      setYearLoading(false);
    }
  };

  const initializeAttendance = async () => {
    if (!selectedYear) {
      showToast('Please select an academic year', 'warning');
      return;
    }

    setOperationStatus(prev => ({
      ...prev,
      initialize: { ...prev.initialize, loading: true, message: '' }
    }));

    try {
      const response = await axios.post(
        `${APPURL}/students/attendance/initialize/${selectedYear}`
      );
      
      setOperationStatus(prev => ({
        ...prev,
        initialize: { 
          loading: false, 
          success: true, 
          message: response.data.message || 'Attendance initialized successfully' 
        }
      }));
      
      showToast('Attendance initialized successfully', 'success');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to initialize attendance';
      setOperationStatus(prev => ({
        ...prev,
        initialize: { 
          loading: false, 
          success: false, 
          message 
        }
      }));
      
      showToast(message, 'error');
    }
  };

  const syncStudentData = async () => {
    setOperationStatus(prev => ({
      ...prev,
      syncData: { ...prev.syncData, loading: true, message: '' }
    }));

    try {
      const response = await axios.post(
        `${APPURL}/students/attendance/sync-student_data`
      );
      
      setOperationStatus(prev => ({
        ...prev,
        syncData: { 
          loading: false, 
          success: true, 
          message: response.data.message || 'Student data synced successfully' 
        }
      }));
      
      showToast('Student data synced successfully', 'success');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to sync student data';
      setOperationStatus(prev => ({
        ...prev,
        syncData: { 
          loading: false, 
          success: false, 
          message 
        }
      }));
      
      showToast(message, 'error');
    }
  };

  const syncSemesterDates = async () => {
    if (!selectedYear) {
      showToast('Please select an academic year', 'warning');
      return;
    }

    setOperationStatus(prev => ({
      ...prev,
      syncSemester: { ...prev.syncSemester, loading: true, message: '' }
    }));

    try {
      const response = await axios.post(
        `${APPURL}/students/attendance/sync-semester_dates/${selectedYear}`
      );
      
      setOperationStatus(prev => ({
        ...prev,
        syncSemester: { 
          loading: false, 
          success: true, 
          message: response.data.message || 'Semester dates synced successfully' 
        }
      }));
      
      showToast('Semester dates synced successfully', 'success');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to sync semester dates';
      setOperationStatus(prev => ({
        ...prev,
        syncSemester: { 
          loading: false, 
          success: false, 
          message 
        }
      }));
      
      showToast(message, 'error');
    }
  };

  const getSelectedYearDetails = (): AcademicYear | undefined => {
    return academicYears.find(year => year.academicYear === selectedYear);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const selectedYearDetails = getSelectedYearDetails();

  if (yearLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Separator />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Toast Notification */}
      {toast.show && (
        <CustomToast 
          message={toast.message} 
          type={toast.type} 
          onClose={hideToast} 
        />
      )}

      <div className="container mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Student Attendance Settings</h1>
          <p className="text-muted-foreground">
            Manage and synchronize student attendance data with academic calendar
          </p>
        </div>

        <Separator />

        {/* Academic Year Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDaysIcon className="h-5 w-5" />
              Academic Year Selection
            </CardTitle>
            <CardDescription>
              Select an academic year to perform operations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="academic-year">Academic Year</Label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger id="academic-year">
                  <SelectValue placeholder="Select academic year" />
                </SelectTrigger>
                <SelectContent>
                  {academicYears.map((year) => (
                    <SelectItem key={year._id} value={year.academicYear}>
                      {year.academicYear}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedYear && selectedYearDetails && (
              <div className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Selected Year Details</h3>
                  <Badge variant="outline">{selectedYear}</Badge>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">Odd Semester</Badge>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Start:</span>
                        <span className="font-medium">
                          {formatDate(selectedYearDetails.sem_odd.startDate)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">End:</span>
                        <span className="font-medium">
                          {formatDate(selectedYearDetails.sem_odd.endDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">Even Semester</Badge>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Start:</span>
                        <span className="font-medium">
                          {formatDate(selectedYearDetails.sem_even.startDate)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">End:</span>
                        <span className="font-medium">
                          {formatDate(selectedYearDetails.sem_even.endDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Operations Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Initialize Attendance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileTextIcon className="h-5 w-5" />
                Initialize Attendance
              </CardTitle>
              <CardDescription>
                Initialize attendance records for all students
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                This will create attendance records for all students in the selected academic year.
              </p>
              
              <Button
                onClick={initializeAttendance}
                disabled={operationStatus.initialize.loading || !selectedYear}
                className="w-full"
                variant="default"
              >
                {operationStatus.initialize.loading ? (
                  <>
                    <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                    Initializing...
                  </>
                ) : (
                  <>
                    <FileTextIcon className="mr-2 h-4 w-4" />
                    Initialize Attendance
                  </>
                )}
              </Button>

              {operationStatus.initialize.message && (
                <Alert variant={operationStatus.initialize.success ? "default" : "destructive"}>
                  {operationStatus.initialize.success ? (
                    <CheckCircleIcon className="h-4 w-4" />
                  ) : (
                    <AlertCircleIcon className="h-4 w-4" />
                  )}
                  <AlertTitle>
                    {operationStatus.initialize.success ? "Success" : "Error"}
                  </AlertTitle>
                  <AlertDescription>
                    {operationStatus.initialize.message}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground">
              Requires selected academic year
            </CardFooter>
          </Card>

          {/* Sync Student Data */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UsersIcon className="h-5 w-5" />
                Sync Student Data
              </CardTitle>
              <CardDescription>
                Synchronize student information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Update student records with the latest information from the database.
              </p>
              
              <Button
                onClick={syncStudentData}
                disabled={operationStatus.syncData.loading}
                className="w-full"
                variant="secondary"
              >
                {operationStatus.syncData.loading ? (
                  <>
                    <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <UsersIcon className="mr-2 h-4 w-4" />
                    Sync Student Data
                  </>
                )}
              </Button>

              {operationStatus.syncData.message && (
                <Alert variant={operationStatus.syncData.success ? "default" : "destructive"}>
                  {operationStatus.syncData.success ? (
                    <CheckCircleIcon className="h-4 w-4" />
                  ) : (
                    <AlertCircleIcon className="h-4 w-4" />
                  )}
                  <AlertTitle>
                    {operationStatus.syncData.success ? "Success" : "Error"}
                  </AlertTitle>
                  <AlertDescription>
                    {operationStatus.syncData.message}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground">
              Independent of academic year selection
            </CardFooter>
          </Card>

          {/* Sync Semester Dates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5" />
                Sync Semester Dates
              </CardTitle>
              <CardDescription>
                Update semester dates from calendar
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Update semester start and end dates from the academic calendar.
              </p>
              
              <Button
                onClick={syncSemesterDates}
                disabled={operationStatus.syncSemester.loading || !selectedYear}
                className="w-full"
                variant="outline"
              >
                {operationStatus.syncSemester.loading ? (
                  <>
                    <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    Sync Semester Dates
                  </>
                )}
              </Button>

              {operationStatus.syncSemester.message && (
                <Alert variant={operationStatus.syncSemester.success ? "default" : "destructive"}>
                  {operationStatus.syncSemester.success ? (
                    <CheckCircleIcon className="h-4 w-4" />
                  ) : (
                    <AlertCircleIcon className="h-4 w-4" />
                  )}
                  <AlertTitle>
                    {operationStatus.syncSemester.success ? "Success" : "Error"}
                  </AlertTitle>
                  <AlertDescription>
                    {operationStatus.syncSemester.message}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground">
              Requires selected academic year
            </CardFooter>
          </Card>
        </div>

        {/* Refresh Button */}
        <div className="flex justify-center">
          <Button
            onClick={fetchAcademicYears}
            variant="ghost"
            className="gap-2"
          >
            {yearLoading ? (
              <Loader2Icon className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCwIcon className="h-4 w-4" />
            )}
            Refresh Academic Years
          </Button>
        </div>
      </div>
    </>
  );
};

export default StudentAttendanceSettings;
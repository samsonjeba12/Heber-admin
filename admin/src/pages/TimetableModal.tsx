import { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { 
  updateTimetableCell, 
  clearTimetableCell,
  updateTimetableCellAPI, 
  clearTimetableCellAPI,
  selectCourses,
  selectStaff,
  selectUpdateLoading,
  selectUpdateError,
  clearUpdateError,
  type Course, 
  type UpdateTimetableCellPayload,
  type ClearTimetableCellPayload
} from '@/features/timetable/timetableSlice';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button'; 
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimetableModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayOrder: number;
  hour: number;
  initialData: {
    paperCode: string;
    paperTitle: string;
    paperType: string;
    staffid: string;
    staffName: string;
  };
  departmentName: string;
  programId: string;
  year: number;
  sectionName: string;
}

export const TimetableModal = ({
  isOpen,
  onClose,
  dayOrder,
  hour,
  initialData,
  departmentName,
  programId,
  year,
  sectionName,
}: TimetableModalProps) => {
  const dispatch = useAppDispatch();
  const courses = useAppSelector(selectCourses);
  const staff = useAppSelector(selectStaff);
  const updateLoading = useAppSelector(selectUpdateLoading);
  const updateError = useAppSelector(selectUpdateError);

  const [formData, setFormData] = useState(initialData);
  const [courseOpen, setCourseOpen] = useState(false);
  const [staffOpen, setStaffOpen] = useState(false);
  const [courseSearch, setCourseSearch] = useState('');
  const [staffSearch, setStaffSearch] = useState('');

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  // Safe filtering with null checks
  const filteredCourses = courses.filter(course => {
    const searchTerm = courseSearch.toLowerCase();
    const courseTitle = (course.Course_title || course.paper_title || '').toLowerCase();
    const courseCode = (course.Course_code || course.paper_code || '').toLowerCase();
    
    return (
      courseTitle.includes(searchTerm) ||
      courseCode.includes(searchTerm) ||
      (course.paper_type || '').toLowerCase().includes(searchTerm) ||
      (course.Course_type || '').toLowerCase().includes(searchTerm)
    );
  });

  const filteredStaff = staff.filter(staffMember => {
    const searchTerm = staffSearch.toLowerCase();
    return (
      staffMember.staffname.toLowerCase().includes(searchTerm) ||
      staffMember.staffid.toLowerCase().includes(searchTerm) ||
      (staffMember.designation || '').toLowerCase().includes(searchTerm)
    );
  });

  // Safe getter functions
  const getCourseDisplayText = (course: Course) => {
    const title = course.Course_title || course.paper_title || 'Unknown Title';
    const code = course.Course_code || course.paper_code || 'Unknown Code';
    return `${title} (${code})`;
  };

  const getCourseValue = (course: Course): string => {
    return course.Course_code || course.paper_code || 'unknown';
  };

  const getCourseTitle = (course: Course): string => {
    return course.Course_title || course.paper_title || '';
  };

  const getCourseType = (course: Course): string => {
    return course.paper_type || course.Course_type || '';
  };

  const handleCourseSelect = (courseValue: string) => {
    if (courseValue === 'unknown') return;
    
    const selectedCourse = courses.find(course => 
      getCourseValue(course) === courseValue
    );
    
    if (selectedCourse) {
      setFormData({
        ...formData,
        paperCode: getCourseValue(selectedCourse),
        paperTitle: getCourseTitle(selectedCourse),
        paperType: getCourseType(selectedCourse),
      });
    }
    setCourseOpen(false);
    setCourseSearch('');
  };

  const handleStaffSelect = (staffId: string) => {
    const selectedStaff = staff.find(staffMember => staffMember.staffid === staffId);
    
    if (selectedStaff) {
      setFormData({
        ...formData,
        staffid: staffId,
        staffName: selectedStaff.staffname,
      });
    }
    setStaffOpen(false);
    setStaffSearch('');
  };

  const clearCourse = () => {
    setFormData({
      ...formData,
      paperCode: '',
      paperTitle: '',
      paperType: '',
    });
  };

  const clearStaff = () => {
    setFormData({
      ...formData,
      staffid: '',
      staffName: '',
    });
  };

  const handleSubmit = async () => {
    if (!formData.paperCode || !formData.staffid) {
      alert('Please select both course and staff');
      return;
    }

    try {
      const updatePayload: UpdateTimetableCellPayload = {
        departmentName,
        programId,
        year,
        sectionName,
        dayOrder,
        hour,
        paperCode: formData.paperCode,
        paperTitle: formData.paperTitle,
        paperType: formData.paperType,
        staffid: formData.staffid,
        staffName: formData.staffName
      };

      dispatch(updateTimetableCell(updatePayload));
      await dispatch(updateTimetableCellAPI(updatePayload)).unwrap();
      onClose();
    } catch (error) {
      console.error('Failed to update timetable:', error);
    }
  };

  const handleClear = async () => {
    try {
      const clearPayload: ClearTimetableCellPayload = {
        departmentName,
        programId,
        year,
        sectionName,
        dayOrder,
        hour
      };

      dispatch(clearTimetableCell(clearPayload));
      await dispatch(clearTimetableCellAPI(clearPayload)).unwrap();
      onClose();
    } catch (error) {
      console.error('Failed to clear timetable cell:', error);
    }
  };

  const handleClose = () => {
    dispatch(clearUpdateError());
    onClose();
    setCourseSearch('');
    setStaffSearch('');
  };

  const selectedCourse = courses.find(course => 
    getCourseValue(course) === formData.paperCode
  );

  const selectedStaff = staff.find(staffMember => staffMember.staffid === formData.staffid);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex-1">
              Edit Timetable - Day {dayOrder}, Hour {hour}
            </div>
            <Badge variant="secondary" className="text-xs">
              {sectionName}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        {updateError && (
          <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md flex justify-between items-center">
            <span>{updateError}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => dispatch(clearUpdateError())}
              className="h-6 px-2 text-destructive hover:bg-destructive/10"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          {/* Course Selection Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="course-select" className="text-base font-semibold">
                Course Selection
              </Label>
              {formData.paperCode && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearCourse}
                  className="h-6 px-2 text-xs text-destructive hover:text-destructive/80"
                >
                  Clear
                </Button>
              )}
            </div>

            <div className="space-y-3">
              <Popover open={courseOpen} onOpenChange={setCourseOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={courseOpen}
                    className="w-full justify-between h-11"
                    disabled={updateLoading}
                  >
                    {selectedCourse ? (
                      <span className="truncate">
                        {getCourseDisplayText(selectedCourse)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Select course...</span>
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput 
                      placeholder="Search courses by title or code..."
                      value={courseSearch}
                      onValueChange={setCourseSearch}
                    />
                    <CommandList>
                      <CommandEmpty>No courses found.</CommandEmpty>
                      <CommandGroup>
                        {filteredCourses.map((course) => {
                          const courseValue = getCourseValue(course);
                          const courseTitle = getCourseTitle(course);
                          const courseType = getCourseType(course);
                          
                          return (
                            <CommandItem
                              key={course._id}
                              value={courseValue}
                              onSelect={() => handleCourseSelect(courseValue)}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  formData.paperCode === courseValue
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {courseTitle || 'Unknown Title'}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {courseValue} • {courseType}
                                </span>
                              </div>
                            </CommandItem>
                          );
                        })}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>

              {/* Course Details */}
              {formData.paperCode && (
                <div className="space-y-2 p-3 bg-muted/50 rounded-md">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <Label className="text-xs text-muted-foreground">Code</Label>
                      <div className="font-medium">{formData.paperCode}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Type</Label>
                      <div className="font-medium">{formData.paperType}</div>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Title</Label>
                    <div className="font-medium text-sm">{formData.paperTitle}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Staff Selection Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="staff-select" className="text-base font-semibold">
                Staff Assignment
              </Label>
              {formData.staffid && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearStaff}
                  className="h-6 px-2 text-xs text-destructive hover:text-destructive/80"
                >
                  Clear
                </Button>
              )}
            </div>

            <div className="space-y-3">
              <Popover open={staffOpen} onOpenChange={setStaffOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={staffOpen}
                    className="w-full justify-between h-11"
                    disabled={updateLoading}
                  >
                    {selectedStaff ? (
                      <span className="truncate">
                        {selectedStaff.staffname}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Select staff...</span>
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput 
                      placeholder="Search staff by name, ID, or designation..."
                      value={staffSearch}
                      onValueChange={setStaffSearch}
                    />
                    <CommandList>
                      <CommandEmpty>No staff members found.</CommandEmpty>
                      <CommandGroup>
                        {filteredStaff.map((staffMember) => (
                          <CommandItem
                            key={staffMember._id}
                            value={staffMember.staffid}
                            onSelect={() => handleStaffSelect(staffMember.staffid)}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                formData.staffid === staffMember.staffid
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            <div className="flex flex-col">
                              <span className="font-medium">{staffMember.staffname}</span>
                              <span className="text-xs text-muted-foreground">
                                {staffMember.staffid} • {staffMember.designation || 'N/A'}
                              </span>
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>

              {/* Staff Details */}
              {formData.staffid && (
                <div className="space-y-2 p-3 bg-muted/50 rounded-md">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <Label className="text-xs text-muted-foreground">Staff ID</Label>
                      <div className="font-medium">{formData.staffid}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Designation</Label>
                      <div className="font-medium">
                        {selectedStaff?.designation || 'N/A'}
                      </div>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Name</Label>
                    <div className="font-medium text-sm">{formData.staffName}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <Button
            variant="destructive"
            onClick={handleClear}
            disabled={updateLoading || (!formData.paperCode && !formData.staffid)}
            className="sm:mr-auto"
          >
            {updateLoading ? 'Clearing...' : 'Clear Cell'}
          </Button>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={updateLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={updateLoading || !formData.paperCode || !formData.staffid}
            >
              {updateLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </DialogFooter>

        {updateLoading && (
          <div className="p-3 bg-primary/10 border border-primary/20 rounded-md">
            {/* Fix the invalid nesting here */}
            <div className="text-primary text-sm text-center flex items-center justify-center gap-2">
              <div className="h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              Updating timetable... Please wait.
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
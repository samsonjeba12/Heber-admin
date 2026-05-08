/* eslint-disable @typescript-eslint/no-explicit-any */
import React, {
  useState,
  useEffect,
  useCallback,
  useDeferredValue,
  useRef,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchDepartmentMentorship,
  assignMultipleStudents,
  setStreamFilter,
  setShiftFilter,
  setProgramFilter,
  setSearchFilter,
  filterStaff,
  clearFilters
} from '@/features/mentor/mentorshipSlice';

import { useVirtualizer } from '@tanstack/react-virtual';

// UI
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Search, Users, UserCheck, Filter, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import type { RootState, AppDispatch } from '@/lib/store';

const ROW_HEIGHT = 72;

const MenteeRegister: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((s: RootState) => s.auth);
  const {
    departmentMentorship,
    loading: mentorshipLoading,
    error: mentorshipError,
    assignedStudents,
    filteredUnassignedStudents,
    filteredStaff,
    filters,
    availableStreams,
    availableShifts,
    availablePrograms
  } = useSelector((s: RootState) => s.mentorship);

  // --- UI state
  const [selectedStaff, setSelectedStaff] = useState<string>('');
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [staffSearchTerm, setStaffSearchTerm] = useState('');
  const [assigning, setAssigning] = useState(false);

  // deferred inputs
  const deferredStudentSearch = useDeferredValue(studentSearchTerm);
  const deferredStaffSearch = useDeferredValue(staffSearchTerm);

  // --- Selection management
  const selectedSetRef = useRef<Set<string>>(new Set());
  const [, setSelectionVersion] = useState(0);
  const bumpSelection = useCallback(() => setSelectionVersion(v => v + 1), []);
  const selectedCount = selectedSetRef.current.size;

  // --- Fetch mentorship data
  useEffect(() => {
    if (user?.department_code) {
      dispatch(fetchDepartmentMentorship(user.department_code));
    }
  }, [user?.department_code, dispatch]);

  // --- Apply filters when search terms change
  useEffect(() => {
    dispatch(setSearchFilter(deferredStudentSearch));
  }, [deferredStudentSearch, dispatch]);

  useEffect(() => {
    dispatch(filterStaff(deferredStaffSearch));
  }, [deferredStaffSearch, dispatch]);

  // --- Assignment map for quick lookup
  const assignmentMap = (() => {
    const map = new Map<string, { staffId: string; staffName: string }>();
    if (!departmentMentorship) return map;

    assignedStudents.forEach(student => {
      departmentMentorship.streams.forEach(stream => {
        stream.shifts.forEach(shift => {
          shift.staff_mentors.forEach(mentor => {
            const hasStudent = mentor.assigned_students?.batches.some(batch =>
              batch.students.some(s => s.student_id === student.student_id)
            );
            if (hasStudent) {
              map.set(student.student_id.toString(), {
                staffId: mentor.staff_id,
                staffName: mentor.staff_name
              });
            }
          });
        });
      });
    });
    return map;
  })();

  // --- Virtualizer setup
  const parentRef = useRef<HTMLDivElement | null>(null);
  const rowCount = filteredUnassignedStudents.length;

  const virtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
  });

  const visibleItems = virtualizer.getVirtualItems();

  // --- Selection handlers
  const toggleSelection = useCallback((studentId: string) => {
    const set = selectedSetRef.current;
    if (set.has(studentId)) set.delete(studentId);
    else set.add(studentId);
    bumpSelection();
  }, [bumpSelection]);

  const selectVisible = useCallback(() => {
    const set = selectedSetRef.current;
    let allSelected = true;

    for (let i = 0; i < visibleItems.length; i++) {
      const idx = visibleItems[i].index;
      const id = filteredUnassignedStudents[idx].student_id.toString();
      if (!set.has(id)) { allSelected = false; break; }
    }

    if (allSelected) {
      visibleItems.forEach(item => {
        const id = filteredUnassignedStudents[item.index].student_id.toString();
        set.delete(id);
      });
    } else {
      visibleItems.forEach(item => {
        const id = filteredUnassignedStudents[item.index].student_id.toString();
        set.add(id);
      });
    }
    bumpSelection();
  }, [visibleItems, filteredUnassignedStudents, bumpSelection]);

  // --- Assign mentor handler
// --- Assign mentor handler
const handleAssignMentor = useCallback(async () => {
  if (selectedSetRef.current.size === 0 || !selectedStaff) {
    toast.error('Please select at least one student and a staff member');
    return;
  }

  const staffMember = filteredStaff.find(s => s.staff_id === selectedStaff);
  if (!staffMember) {
    toast.error('Selected staff member not found');
    return;
  }

  // Collect all selected student IDs
  const selectedStudentIds = Array.from(selectedSetRef.current).map(studentId => {
    const student = filteredUnassignedStudents.find(s => s.student_id.toString() === studentId);
    if (!student) throw new Error(`Student ${studentId} not found`);
    return student.student_id;
  });

  // Get first student for stream, shift info (assuming all selected students are from same stream/shift)
  const firstStudent = filteredUnassignedStudents.find(s => 
    s.student_id.toString() === Array.from(selectedSetRef.current)[0]
  );

  if (!firstStudent) {
    toast.error('Unable to retrieve student information');
    return;
  }

  const staff_stream = filteredStaff.find(s => s.staff_id === selectedStaff)?.stream;
  // Create single assignment with all student IDs
  const assignment = {
    department_code: user?.department_code || '',
    studentIds: selectedStudentIds, // Send all student IDs as array
    staffId: selectedStaff,
    streamName:staff_stream!,
    shiftName: firstStudent.shift!,
    // Remove batch and programCode as they're not needed in the request
  };

  setAssigning(true);
  try { 
    await dispatch(assignMultipleStudents([assignment])).unwrap();
    toast.success(`Successfully assigned ${selectedSetRef.current.size} students to mentor`);

    // Clear selection
    selectedSetRef.current.clear();
    bumpSelection();
    setSelectedStaff('');

    // Refresh data
    if (user?.department_code) {
      dispatch(fetchDepartmentMentorship(user.department_code));
    }
  } catch (error: any) {
    console.error('Assignment error:', error);
    toast.error(error?.message || 'Failed to assign students to mentor');
  } finally {
    setAssigning(false);
  }
}, [selectedStaff, filteredUnassignedStudents, filteredStaff, user?.department_code, dispatch, bumpSelection]);


  
  // --- Helper functions
  const isSelected = useCallback((studentId: string) => {
    return selectedSetRef.current.has(studentId);
  }, []);

  const clearAllFilters = useCallback(() => {
    setStudentSearchTerm('');
    setStaffSearchTerm('');
    dispatch(clearFilters());
  }, [dispatch]);

  const hasActiveFilters = filters.stream !== 'all' || 
                          filters.shift !== 'all' || 
                          filters.program !== 'all' || 
                          filters.searchTerm !== '';

  // --- Loading state
  const isLoading = mentorshipLoading && !departmentMentorship;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading mentorship data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mentee Register</h1>
          <p className="text-muted-foreground text-sm">Assign mentors to students efficiently</p>
        </div>
        <div className="flex items-center gap-2">
          {departmentMentorship && (
            <Badge variant="secondary" className="text-xs">
              {departmentMentorship.total_students || 0} Total • {departmentMentorship.unassigned_students_count || 0} Unassigned
            </Badge>
          )}
          <Badge variant="secondary" className="text-xs">
            {filteredUnassignedStudents.length} Available • {filteredStaff.length} Staff
          </Badge>
        </div>
      </div>

      {mentorshipError && (
        <div className="bg-destructive/15 text-destructive px-4 py-3 rounded-md text-sm">
          {mentorshipError}
        </div>
      )}

      {/* Filters Card */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Label className="text-sm font-medium">Filters</Label>
            </div>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearAllFilters} className="h-8 text-xs">
                <X className="h-3 w-3 mr-1" />
                Clear All
              </Button>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* Stream Filter */}
            <div className="space-y-2">
              <Label htmlFor="stream-filter" className="text-xs font-medium">Stream</Label>
              <select
                id="stream-filter"
                value={filters.stream}
                onChange={(e) => dispatch(setStreamFilter(e.target.value))}
                className="flex w-full h-9 text-xs rounded-md border border-input bg-transparent px-2 py-1 shadow-sm"
              >
                {availableStreams.map(stream => (
                  <option key={stream} value={stream}>
                    {stream === 'all' ? 'All Streams' : stream}
                  </option>
                ))}
              </select>
            </div>

            {/* Shift Filter */}
            <div className="space-y-2">
              <Label htmlFor="shift-filter" className="text-xs font-medium">Shift</Label>
              <select
                id="shift-filter"
                value={filters.shift}
                onChange={(e) => dispatch(setShiftFilter(e.target.value))}
                className="flex w-full h-9 text-xs rounded-md border border-input bg-transparent px-2 py-1 shadow-sm"
              >
                {availableShifts.map(shift => (
                  <option key={shift} value={shift}>
                    {shift === 'all' ? 'All Shifts' : shift}
                  </option>
                ))}
              </select>
            </div>

            {/* Program Filter */}
            <div className="space-y-2">
              <Label htmlFor="program-filter" className="text-xs font-medium">Programme</Label>
              <select
                id="program-filter"
                value={filters.program}
                onChange={(e) => dispatch(setProgramFilter(e.target.value))}
                className="flex w-full h-9 text-xs rounded-md border border-input bg-transparent px-2 py-1 shadow-sm"
              >
                {availablePrograms.map(program => (
                  <option key={program} value={program}>
                    {program === 'all' ? 'All Programmes' : program}
                  </option>
                ))}
              </select>
            </div>

            {/* Active Filters Badge */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Active Filters</Label>
              <div className="flex flex-wrap gap-1 min-h-9 items-center">
                {filters.stream !== 'all' && (
                  <Badge variant="secondary" className="text-xs">
                    Stream: {filters.stream}
                  </Badge>
                )}
                {filters.shift !== 'all' && (
                  <Badge variant="secondary" className="text-xs">
                    Shift: {filters.shift}
                  </Badge>
                )}
                {filters.program !== 'all' && (
                  <Badge variant="secondary" className="text-xs">
                    Programme: {filters.program}
                  </Badge>
                )}
                {!hasActiveFilters && (
                  <span className="text-xs text-muted-foreground">No active filters</span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Select students from the left and a staff mentor from the right to assign
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={selectedCount > 0 ? "default" : "secondary"}>
                {selectedCount} selected
              </Badge>
              <Button
                onClick={handleAssignMentor}
                disabled={selectedCount === 0 || !selectedStaff || assigning}
                size="sm"
              >
                {assigning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Assigning...
                  </>
                ) : (
                  'Assign Mentor'
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Students List (virtualized) */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="h-4 w-4" />
                Available Students (Mentees)
              </CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={selectVisible}>
                  Toggle Visible
                </Button>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students by name, roll no, stream..."
                  value={studentSearchTerm}
                  onChange={(e) => setStudentSearchTerm(e.target.value)}
                  className="pl-9 h-9 text-sm"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Showing {filteredUnassignedStudents.length} unassigned students</span>
                <span>{assignedStudents.length} students already assigned</span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div ref={parentRef} style={{ height: 440, overflow: 'auto' }}>
              <div style={{ height: virtualizer.getTotalSize(), width: '100%', position: 'relative' }}>
                {virtualizer.getVirtualItems().map(virtualRow => {
                  const student = filteredUnassignedStudents[virtualRow.index];
                  if (!student) return null;

                  const studentId = student.student_id.toString();
                  const top = virtualRow.start;
                  const checked = isSelected(studentId);
                  const assigned = assignmentMap.has(studentId);

                  return (
                    <div
                      key={studentId}
                      style={{ position: 'absolute', top, left: 0, width: '100%', height: virtualRow.size }}
                      className={`border-b hover:bg-muted/50 cursor-pointer ${checked ? 'bg-primary/5' : ''}`}
                      onClick={() => toggleSelection(studentId)}
                    >
                      <div className="p-3 flex items-center gap-3 h-full">
                        <Checkbox checked={checked} className="shrink-0 pointer-events-none" />
                        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center border shrink-0">
                          <img 
                                src={`http://117.232.64.75/photos/uploads/${student.student_id}`} 
                                alt={student.student_name}
                                className="w-12 h-12 rounded object-cover object-top"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  const fallback = target.nextElementSibling as HTMLElement;
                                  if (fallback) fallback.classList.remove('hidden');
                                }}
                              />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <div className="min-w-0">
                              <h3 className="font-semibold text-sm truncate">{student.student_name}</h3>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5 flex-wrap">
                                <span>Roll: {student.student_id}</span>
                                <span>•</span>
                                <span className="truncate">{student.stream}</span>
                                <span>•</span>
                                <span className="truncate">{student.shift}</span>
                                <span>•</span>
                                <span className="truncate">{student.program_code}</span>
                                {student.batch && (
                                  <>
                                    <span>•</span>
                                    <span className="truncate">Batch: {student.batch}</span>
                                  </>
                                )}
                              </div>
                            </div>

                            {assigned && (
                              <Badge variant="outline" className="shrink-0 ml-1 text-xs">
                                Assigned to {assignmentMap.get(studentId)?.staffName}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Staff list */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <UserCheck className="h-4 w-4" />
              Staff (Mentors)
              {selectedStaff && (
                <Badge variant="default" className="text-xs">
                  Selected
                </Badge>
              )}
            </CardTitle>
            <div className="space-y-3 pt-2">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search staff..."
                  value={staffSearchTerm}
                  onChange={(e) => setStaffSearchTerm(e.target.value)}
                  className="pl-9 h-9 text-sm"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Showing {filteredStaff.length} staff members</span>
                {staffSearchTerm && (
                  <Button variant="outline" size="sm" onClick={() => setStaffSearchTerm('')} className="h-8 text-xs">
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <ScrollArea className="h-[440px]">
              <RadioGroup value={selectedStaff} onValueChange={setSelectedStaff}>
                {filteredStaff.map(staff => (
                  <div
                    key={staff.staff_id}
                    className={`p-3 border-b hover:bg-muted/50 cursor-pointer ${selectedStaff === staff.staff_id ? 'bg-primary/5 border-primary/20' : ''
                      }`}
                    onClick={() => setSelectedStaff(staff.staff_id)}
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value={staff.staff_id} id={`staff-${staff.staff_id}`} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <label htmlFor={`staff-${staff.staff_id}`} className="flex-1 cursor-pointer">
                            <h3 className="font-semibold text-sm truncate">
                              {staff.salute} {staff.staff_name}
                            </h3>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5 flex-wrap">
                              <span className="truncate">{staff.designation}</span> 
                            </div>
                          </label>
                          <Badge variant="secondary" className="shrink-0 ml-1 text-xs">
                            {/* You can add mentee count here if available */}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MenteeRegister;
import React, { useState, useCallback, useMemo, useDeferredValue, useEffect } from 'react';
import axios from 'axios';
import type { Staff, StaffAllocation, AvailableDate, DateLoads, DutyDate, StaffCategory } from '../../types/ExamSchedule';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Calendar, Users, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
  setStaffData,
  setAvailableDates,
  setAllocationResult,
  setIsLoading,
  setError,
  setActiveTab,
  loadStaffData,
} from '@/features/examination/examScheduleSlice';
import StaffManagement from '@/components/exam/StaffManagement';

const DEFAULT_FN_CAPACITY = 10;
const DEFAULT_AN_CAPACITY = 10;

// Utility function to calculate years of experience from DOJ
const calculateYearsOfExperience = (doj: string, referenceDate: Date = new Date()): number => {
  if (!doj) return 0;
  
  try {
    const joinDate = new Date(doj);
    const currentDate = referenceDate;
    
    // Check if the date is valid
    if (isNaN(joinDate.getTime())) {
      console.warn('Invalid DOJ:', doj);
      return 0;
    }
    
    let years = currentDate.getFullYear() - joinDate.getFullYear();
    const monthDiff = currentDate.getMonth() - joinDate.getMonth();
    
    // Adjust if current month is before join month, or same month but earlier day
    if (monthDiff < 0 || (monthDiff === 0 && currentDate.getDate() < joinDate.getDate())) {
      years--;
    }
    
    return Math.max(0, years); // Ensure non-negative value
  } catch (error) {
    console.error('Error calculating years of experience:', error);
    return 0;
  }
};

// Enhanced function with detailed experience breakdown
interface ExperienceResult {
  years: number;
  months: number;
  totalMonths: number;
  formatted: string;
}

const calculateDetailedExperience = (doj: string, referenceDate: Date = new Date()): ExperienceResult => {
  if (!doj) {
    return { years: 0, months: 0, totalMonths: 0, formatted: '0 years 0 months' };
  }
  
  try {
    const joinDate = new Date(doj);
    const currentDate = referenceDate;
    
    if (isNaN(joinDate.getTime())) {
      return { years: 0, months: 0, totalMonths: 0, formatted: '0 years 0 months' };
    }
    
    let years = currentDate.getFullYear() - joinDate.getFullYear();
    let months = currentDate.getMonth() - joinDate.getMonth();
    
    if (months < 0) {
      years--;
      months += 12;
    }
    
    // Adjust for days if current day is before join day
    if (currentDate.getDate() < joinDate.getDate()) {
      months--;
      if (months < 0) {
        years--;
        months = 11;
      }
    }
    
    const totalMonths = years * 12 + months;
    
    return {
      years: Math.max(0, years),
      months: Math.max(0, months),
      totalMonths: Math.max(0, totalMonths),
      formatted: `${Math.max(0, years)} years ${Math.max(0, months)} months`
    };
  } catch (error) {
    console.error('Error calculating detailed experience:', error);
    return { years: 0, months: 0, totalMonths: 0, formatted: '0 years 0 months' };
  }
};

// Memoized Available Dates Manager Component
const AvailableDatesManager = React.memo(({
  availableDates,
  setAvailableDates,
  setError,
}: {
  availableDates: AvailableDate[];
  setAvailableDates: (dates: AvailableDate[]) => void;
  setError: (error: string) => void;
}) => {
  const [newDate, setNewDate] = useState('');
  const [newFnCapacity, setNewFnCapacity] = useState(DEFAULT_FN_CAPACITY);
  const [newAnCapacity, setNewAnCapacity] = useState(DEFAULT_AN_CAPACITY);

  const addDate = useCallback(() => {
    if (newDate) {
      if (availableDates.some(date => date.date === newDate)) {
        setError('This date has already been added');
        return;
      }
      setAvailableDates([...availableDates, {
        date: newDate,
        fn_capacity: newFnCapacity,
        an_capacity: newAnCapacity
      }]);
      setNewDate('');
      setNewFnCapacity(DEFAULT_FN_CAPACITY);
      setNewAnCapacity(DEFAULT_AN_CAPACITY);
    }
  }, [newDate, newFnCapacity, newAnCapacity, availableDates, setAvailableDates, setError]);

  const removeDate = useCallback((index: number) => {
    const newDates = [...availableDates];
    newDates.splice(index, 1);
    setAvailableDates(newDates);
  }, [availableDates, setAvailableDates]);

  const handleFnCapacityChange = useCallback((value: string) => {
    setNewFnCapacity(Math.max(1, parseInt(value) || 1));
  }, []);

  const handleAnCapacityChange = useCallback((value: string) => {
    setNewAnCapacity(Math.max(1, parseInt(value) || 1));
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Manage Exam Dates & Shifts
        </CardTitle>
        <CardDescription>
          Add exam dates with separate capacities for FN and AN shifts
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <Label htmlFor="date">Exam Date</Label>
            <Input
              id="date"
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fn-capacity">FN Capacity</Label>
            <Input
              id="fn-capacity"
              type="number"
              value={newFnCapacity}
              onChange={(e) => handleFnCapacityChange(e.target.value)}
              min="1"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="an-capacity">AN Capacity</Label>
            <Input
              id="an-capacity"
              type="number"
              value={newAnCapacity}
              onChange={(e) => handleAnCapacityChange(e.target.value)}
              min="1"
            />
          </div>
          <Button onClick={addDate} disabled={!newDate}>
            Add Date
          </Button>
        </div>

        {availableDates.length > 0 && (
          <div className="space-y-2">
            <Label>Available Dates ({availableDates.length})</Label>
            <div className="grid gap-2 max-h-60 overflow-y-auto">
              {availableDates.map((date, index) => (
                <DateItem
                  key={`${date.date}-${index}`}
                  date={date}
                  onRemove={() => removeDate(index)}
                />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
});

AvailableDatesManager.displayName = 'AvailableDatesManager';

// Memoized Date Item Component
const DateItem = React.memo(({
  date,
  onRemove
}: {
  date: AvailableDate;
  onRemove: () => void;
}) => (
  <div className="flex items-center justify-between p-3 border rounded-lg">
    <div className="flex items-center gap-4">
      <Badge variant="secondary" className="flex items-center gap-1">
        <Calendar className="h-3 w-3" />
        {date.date}
      </Badge>
      <div className="flex gap-2">
        <Badge variant="outline" className="bg-blue-50">
          FN: {date.fn_capacity}
        </Badge>
        <Badge variant="outline" className="bg-orange-50">
          AN: {date.an_capacity}
        </Badge>
      </div>
    </div>
    <Button
      variant="ghost"
      size="sm"
      onClick={onRemove}
    >
      <X className="h-4 w-4" />
    </Button>
  </div>
));

DateItem.displayName = 'DateItem';

// Memoized Allocation Results Component
const AllocationResults = React.memo(({ allocationResult }: { allocationResult: StaffAllocation[] }) => {
  if (allocationResult.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No allocation results yet. Run the allocation process first.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Allocation Results</CardTitle>
        <CardDescription>
          Duty allocation completed for {allocationResult.length} teaching staff members
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff Name</TableHead>
                <TableHead>Experience</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Slots</TableHead>
                <TableHead>Duty Dates & Shifts</TableHead>
                <TableHead>In-charge</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allocationResult.map((allocation) => (
                <AllocationRow key={allocation._id} allocation={allocation} />
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
});

AllocationResults.displayName = 'AllocationResults';

// Memoized Allocation Row Component
const AllocationRow = React.memo(({ allocation }: { allocation: StaffAllocation }) => {
  const experience = useMemo(() => 
    calculateDetailedExperience(allocation.doj), [allocation.doj]
  );

  return (
    <TableRow>
      <TableCell className="font-medium">
        <div>
          {allocation.staffname}
          <div className="text-xs text-muted-foreground">
            DOJ: {new Date(allocation.doj).toLocaleDateString()}
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="space-y-1">
          <Badge variant="outline" className="bg-green-50">
            {experience.years} years
          </Badge>
          <div className="text-xs text-muted-foreground">
            {experience.months} months
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant="outline">
          {allocation.category}
        </Badge>
      </TableCell>
      <TableCell>
        <Badge>
          {allocation.slots_allocated}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="flex flex-wrap gap-1">
          {allocation.duty_dates.map((duty, index) => (
            <Badge key={`${duty.date}-${duty.shift}-${index}`} variant="secondary" className="text-xs">
              {duty.date} ({duty.shift})
            </Badge>
          ))}
        </div>
      </TableCell>
      <TableCell>
        {allocation.incharge && (
          <Badge variant="outline">
            {allocation.incharge}
          </Badge>
        )}
      </TableCell>
    </TableRow>
  );
});

AllocationRow.displayName = 'AllocationRow';

// Memoized Stats Card Component
const StatsCard = React.memo(({
  title,
  value,
  description
}: {
  title: string;
  value: string | number;
  description?: string;
}) => (
  <div className="space-y-1">
    <p className="text-muted-foreground text-sm">{title}</p>
    <p className="text-2xl font-bold">{value}</p>
    {description && <p className="text-xs text-muted-foreground">{description}</p>}
  </div>
));

StatsCard.displayName = 'StatsCard';

const ExamSchedule: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    staffData,
    staffDataLoaded,
    availableDates,
    allocationResult,
    isLoading,
    error,
    activeTab
  } = useAppSelector((state) => state.examSchedule);

  // Use deferred values for expensive calculations
  const deferredStaffData = useDeferredValue(staffData);
  const deferredAvailableDates = useDeferredValue(availableDates);

  useEffect(() => {
    if (!staffDataLoaded && !isLoading) {
      dispatch(loadStaffData());
    }
  }, [dispatch, staffDataLoaded, isLoading]);

  // Memoized calculations with deferred values
  const availableStaff = useMemo(() =>
    deferredStaffData.filter(staff =>
      staff.dutyStatus === 'available' &&
      staff.category === 'teaching'
    ), [deferredStaffData]
  );

  const staffByCategory = useMemo(() =>
    deferredStaffData.reduce((acc, staff) => {
      const category = staff.category || 'teaching';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<StaffCategory, number>), [deferredStaffData]
  );

  const totalSlots = useMemo(() =>
    deferredAvailableDates.reduce((sum, date) => ({
      fn: sum.fn + date.fn_capacity,
      an: sum.an + date.an_capacity
    }), { fn: 0, an: 0 }), [deferredAvailableDates]
  );

  // Calculate average experience for stats
  const averageExperience = useMemo(() => {
    if (availableStaff.length === 0) return 0;
    const totalExp = availableStaff.reduce((sum, staff) => 
      sum + calculateYearsOfExperience(staff.doj), 0
    );
    return (totalExp / availableStaff.length).toFixed(1);
  }, [availableStaff]);

  // Optimized fetchStaffData with error handling
  const fetchStaffData = useCallback(async () => {
    try {
      dispatch(setIsLoading(true));
      dispatch(setError(''));

      const response = await axios.get('http://117.232.64.75/api/staff/', {
        timeout: 10000, // 10 second timeout
      });

      if (response.data) {
        const data = response.data.data;
        const newStaffData = Array.isArray(data) ? data : [data];

        // Batch initialize staff data with calculated experience
        const initializedStaff = newStaffData.map((staff: Staff) => ({
          ...staff,
          years_of_experience: calculateYearsOfExperience(staff?.joining_date), // Calculate from DOJ
          category: (staff?.employee_type as StaffCategory) || 'teaching',
          dutyStatus: staff?.dutyStatus || 'available',
          incharge: staff?.incharge || ''
        }));

        dispatch(setStaffData(initializedStaff));
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err) {
      const errorMessage = axios.isAxiosError(err)
        ? `Network error: ${err.message}`
        : `Error: ${(err as Error).message}`;
      dispatch(setError('Error fetching staff data: ' + errorMessage));
    } finally {
      dispatch(setIsLoading(false));
    }
  }, [dispatch]);

  // Memoized slot allocation logic based on experience
  const determineSlotsToAllocate = useCallback((years_of_experience: number): number => {
    if (years_of_experience >= 21) return 1;
    if (years_of_experience >= 17) return 2;
    if (years_of_experience >= 11) return 3;
    if (years_of_experience >= 7) return 4;
    return 5;
  }, []);

  // Optimized duty date generation
  const generateDutyDates = useCallback((
    slots: number,
    dateLoads: DateLoads,
    availableDates: AvailableDate[]
  ): DutyDate[] => {
    const dutyDates: DutyDate[] = [];
    let remainingSlots = slots;

    // Pre-calculate available slots
    const availableSlots: Array<{ date: string, shift: 'FN' | 'AN', load: number, capacity: number }> = [];

    availableDates.forEach(availableDate => {
      const date = availableDate.date;
      const fnLoad = dateLoads[date]?.fn || 0;
      const anLoad = dateLoads[date]?.an || 0;

      if (fnLoad < availableDate.fn_capacity) {
        availableSlots.push({
          date,
          shift: 'FN',
          load: fnLoad,
          capacity: availableDate.fn_capacity
        });
      }

      if (anLoad < availableDate.an_capacity) {
        availableSlots.push({
          date,
          shift: 'AN',
          load: anLoad,
          capacity: availableDate.an_capacity
        });
      }
    });

    // Sort by load for optimal distribution
    availableSlots.sort((a, b) => a.load - b.load);

    while (remainingSlots > 0 && availableSlots.length > 0) {
      const bestSlot = availableSlots[0];

      dutyDates.push({ date: bestSlot.date, shift: bestSlot.shift });

      // Update loads
      dateLoads[bestSlot.date] = dateLoads[bestSlot.date] || { fn: 0, an: 0 };
      dateLoads[bestSlot.date][bestSlot.shift === 'FN' ? 'fn' : 'an']++;

      // Remove filled slots and re-sort
      if (dateLoads[bestSlot.date][bestSlot.shift === 'FN' ? 'fn' : 'an'] >= bestSlot.capacity) {
        availableSlots.shift();
      } else {
        bestSlot.load++;
        // Only re-sort if we have more than 1 slot
        if (availableSlots.length > 1) {
          availableSlots.sort((a, b) => a.load - b.load);
        }
      }

      remainingSlots--;
    }

    return dutyDates;
  }, []);

  // Optimized allocation handler
  const handleAllocation = useCallback(async () => {
    if (availableDates.length === 0) {
      dispatch(setError('Please add available dates first'));
      return;
    }

    if (availableStaff.length === 0) {
      dispatch(setError('No available teaching staff for duty allocation'));
      return;
    }

    dispatch(setIsLoading(true));
    dispatch(setError(''));

    // Use setTimeout to prevent blocking the main thread
    setTimeout(() => {
      try {
        const dateLoads: DateLoads = {};

        // Initialize date loads
        availableDates.forEach(date => {
          dateLoads[date.date] = { fn: 0, an: 0 };
        });

        const maxTotalSlots = totalSlots.fn + totalSlots.an;
        let totalAssignedSlots = 0;
        const allocations: StaffAllocation[] = [];

        // Sort staff by experience (most experienced first)
        const sortedStaff = [...availableStaff].sort((a, b) =>
          (calculateYearsOfExperience(b.doj) - calculateYearsOfExperience(a.doj))
        );

        for (const staff of sortedStaff) {
          if (totalAssignedSlots >= maxTotalSlots) break;

          const experience = calculateYearsOfExperience(staff.doj);
          const slots = determineSlotsToAllocate(experience);
          const remainingCapacity = maxTotalSlots - totalAssignedSlots;
          const slotsToAllocate = Math.min(slots, remainingCapacity);

          if (slotsToAllocate === 0) break;

          const dutyDates = generateDutyDates(slotsToAllocate, dateLoads, availableDates);
          const actualSlotsAllocated = dutyDates.length;

          if (actualSlotsAllocated === 0) break;

          totalAssignedSlots += actualSlotsAllocated;

          allocations.push({
            ...staff,
            years_of_experience: experience, // Use calculated experience
            slots_allocated: actualSlotsAllocated,
            duty_dates: dutyDates,
            shift: 'Mixed'
          });
        }

        dispatch(setAllocationResult(allocations));
        dispatch(setActiveTab('results'));

      } catch (err) {
        dispatch(setError('Error during allocation: ' + (err as Error).message));
      } finally {
        dispatch(setIsLoading(false));
      }
    }, 0);
  }, [
    availableDates,
    availableStaff,
    totalSlots,
    determineSlotsToAllocate,
    generateDutyDates,
    dispatch
  ]);

  // Memoized error alert
  const ErrorAlert = useMemo(() => {
    if (!error) return null;

    return (
      <Alert variant="destructive" className="animate-in fade-in duration-300">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }, [error]);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-muted-foreground">
            Advanced duty allocation with shift management (Teaching Staff Only)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">
            {availableStaff.length} Teaching Staff Available
          </Badge>
          <Button variant="outline" onClick={fetchStaffData} disabled={isLoading}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Refresh Staff'}
          </Button>
        </div>
      </div>

      {ErrorAlert}

      <Tabs value={activeTab} onValueChange={(value) => dispatch(setActiveTab(value))}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="allocation">Duty Allocation</TabsTrigger>
          <TabsTrigger value="staff">Staff Management</TabsTrigger>
          <TabsTrigger value="results">Allocation Results</TabsTrigger>
        </TabsList>

        <TabsContent value="allocation" className="space-y-6 animate-in fade-in duration-300">
          <div className="grid gap-6 lg:grid-cols-2">
            <AvailableDatesManager
              availableDates={availableDates}
              setAvailableDates={(dates) => dispatch(setAvailableDates(dates))}
              setError={(error) => dispatch(setError(error))}
            />

            <Card>
              <CardHeader>
                <CardTitle>Allocation Control</CardTitle>
                <CardDescription>
                  Configure and start the duty allocation process (Teaching Staff Only)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <StatsCard title="Available Teaching Staff" value={availableStaff.length} />
                  <StatsCard title="Average Experience" value={`${averageExperience} yrs`} />
                  <StatsCard title="Total FN Slots" value={totalSlots.fn} />
                  <StatsCard title="Total AN Slots" value={totalSlots.an} />
                </div>

                <div className="space-y-2">
                  <Label>Staff Categories Summary</Label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(staffByCategory).map(([category, count]) => (
                      <Badge key={category} variant="secondary" className="justify-center">
                        {category}: {count}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleAllocation}
                  disabled={isLoading || availableStaff.length === 0 || availableDates.length === 0}
                  className="w-full"
                  size="lg"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Allocating Duties...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Start Duty Allocation
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="staff" className="animate-in fade-in duration-300">
          <StaffManagement />
        </TabsContent>

        <TabsContent value="results" className="animate-in fade-in duration-300">
          <AllocationResults allocationResult={allocationResult} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default React.memo(ExamSchedule);
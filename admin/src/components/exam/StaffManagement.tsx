// components/StaffManagement.tsx
import React, { useCallback, useMemo, useState, useEffect, useDeferredValue, useRef } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, UserCheck, Users, UserX, Loader2, Plus, Calendar, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import {
  clearSelection,
  removeStaff,
  setSelectedStaff,
  updateStaffProperty,
  loadStaffData,
  removeSelectedStaff,
  addStaff
} from "@/features/examination/examScheduleSlice";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import type { Staff, StaffCategory, DutyStatus, StaffAssign } from "@/types/ExamSchedule";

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

// Experience Badge Component
const ExperienceBadge = React.memo(({ doj }: { doj: string }) => {
  const experience = useMemo(() => calculateDetailedExperience(doj), [doj]);
  
  const getExperienceColor = (years: number) => {
    if (years >= 20) return "bg-purple-100 text-purple-800 border-purple-200";
    if (years >= 15) return "bg-blue-100 text-blue-800 border-blue-200";
    if (years >= 10) return "bg-green-100 text-green-800 border-green-200";
    if (years >= 5) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-gray-100 text-gray-800 border-gray-200";
  };

  return (
    <div className="flex flex-col gap-1">
      <Badge 
        variant="outline" 
        className={`text-xs font-medium ${getExperienceColor(experience.years)}`}
      >
        <Calendar className="h-3 w-3 mr-1" />
        {experience.years}y {experience.months}m
      </Badge>
      <div className="text-xs text-muted-foreground truncate">
        DOJ: {doj ? new Date(doj).toLocaleDateString() : 'N/A'}
      </div>
    </div>
  );
});

ExperienceBadge.displayName = 'ExperienceBadge';

// Category Badge Component with Duty Eligibility
// Category Badge Component with Duty Eligibility
const CategoryBadge = React.memo(({ category }: { category: StaffCategory | undefined }) => {
  // Provide a default category if undefined
  const safeCategory = category || 'teaching';
  
  const getCategoryConfig = (cat: StaffCategory) => {
    switch (cat) {
      case 'teaching':
        return {
          label: 'Teaching',
          variant: 'default' as const,
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: BookOpen,
          eligibleForDuty: true
        };
      case 'squad':
        return {
          label: 'Squad',
          variant: 'secondary' as const,
          color: 'bg-green-100 text-green-800 border-green-200',
          icon: Users,
          eligibleForDuty: false
        };
      case 'committee':
        return {
          label: 'Committee',
          variant: 'outline' as const,
          color: 'bg-orange-100 text-orange-800 border-orange-200',
          icon: Users,
          eligibleForDuty: false
        };
      case 'block_incharge':
        return {
          label: 'Block Incharge',
          variant: 'secondary' as const,
          color: 'bg-purple-100 text-purple-800 border-purple-200',
          icon: UserCheck,
          eligibleForDuty: false
        };
      default:
        return {
          label: 'Teaching', // Default to teaching
          variant: 'default' as const,
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: BookOpen,
          eligibleForDuty: true
        };
    }
  };

  const config = getCategoryConfig(safeCategory);
  const IconComponent = config.icon;

  return (
    <div className="flex flex-col gap-1">
      <Badge 
        variant={config.variant}
        className={`text-xs font-medium ${config.color}`}
      >
        <IconComponent className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
      {!config.eligibleForDuty && (
        <div className="text-xs text-muted-foreground italic">
          Not eligible for duty
        </div>
      )}
    </div>
  );
});

CategoryBadge.displayName = 'CategoryBadge';

CategoryBadge.displayName = 'CategoryBadge';

// Virtualized Staff Row Component
const StaffRow = React.memo(({
  staff,
  isSelected,
  onToggleSelection, 
  onUpdateDutyStatus,
  onUpdateIncharge,
  onRemove
}: {
  staff: Staff;
  isSelected: boolean;
  onToggleSelection: (id: string) => void;
  onUpdateCategory: (id: string, category: StaffCategory) => void;
  onUpdateDutyStatus: (id: string, status: DutyStatus) => void;
  onUpdateIncharge: (id: string, incharge: string) => void;
  onRemove: (id: string) => void;
}) => {
  const getStatusIcon = (status: DutyStatus) => {
    switch (status) {
      case 'available': return <UserCheck className="h-3 w-3 text-green-500" />;
      case 'ml': return <UserX className="h-3 w-3 text-red-500" />;
      case 'releaved': return <UserX className="h-3 w-3 text-orange-500" />;
      default: return null;
    }
  };

  const isTeachingStaff = staff.category === 'teaching';

  return (
    <TableRow className={`hover:bg-muted/50 transition-colors ${
      !isTeachingStaff ? 'bg-gray-50' : ''
    }`}>
      <TableCell className="w-12">
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => onToggleSelection(staff._id)}
          aria-label={`Select ${staff.staffname}`}
          disabled={!isTeachingStaff} // Only allow selection of teaching staff
        />
      </TableCell>
      <TableCell className="font-medium max-w-[200px]">
        <div className="flex flex-col">
          <span className="truncate">{staff.staffname}</span>
          <span className="text-xs text-muted-foreground truncate">{staff.department}</span>
          <span className="text-xs text-muted-foreground truncate">{staff.designation}</span>
        </div>
      </TableCell>
      <TableCell>
        <CategoryBadge category={staff.category} />
      </TableCell>
      <TableCell>
        <Select
          value={staff.dutyStatus}
          onValueChange={(value: DutyStatus) => onUpdateDutyStatus(staff._id, value)}
          disabled={!isTeachingStaff} // Only teaching staff can have duty status changed
        >
          <SelectTrigger className="w-28 h-8">
            <div className="flex items-center gap-1">
              {getStatusIcon(staff.dutyStatus!)}
              <SelectValue />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="ml">ML</SelectItem>
            <SelectItem value="releaved">Releaved</SelectItem>
          </SelectContent>
        </Select>
        {!isTeachingStaff && (
          <div className="text-xs text-muted-foreground mt-1">
            Duty status not applicable
          </div>
        )}
      </TableCell>
      <TableCell>
        <Input
          value={staff.incharge || ''}
          onChange={(e) => onUpdateIncharge(staff._id, e.target.value)}
          placeholder="Block/Squad"
          className="w-24 h-8"
          disabled={!isTeachingStaff} // Only teaching staff can have incharge roles
        />
      </TableCell>
      <TableCell>
        <ExperienceBadge doj={staff.doj} />
      </TableCell>
      <TableCell className="w-16">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRemove(staff._id)}
          className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
          aria-label={`Remove ${staff.staffname}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </TableCell>
    </TableRow>
  );
});

StaffRow.displayName = 'StaffRow';

// Loading Skeleton Rows
const LoadingSkeleton = () => (
  <>
    {Array.from({ length: 8 }).map((_, index) => (
      <TableRow key={index}>
        <TableCell><Skeleton className="h-4 w-4 rounded" /></TableCell>
        <TableCell>
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
        </TableCell>
        <TableCell><Skeleton className="h-8 w-32 rounded" /></TableCell>
        <TableCell><Skeleton className="h-8 w-28 rounded" /></TableCell>
        <TableCell><Skeleton className="h-8 w-24 rounded" /></TableCell>
        <TableCell>
          <div className="space-y-2">
            <Skeleton className="h-6 w-16 rounded" />
            <Skeleton className="h-3 w-20 rounded" />
          </div>
        </TableCell>
        <TableCell><Skeleton className="h-8 w-8 rounded" /></TableCell>
      </TableRow>
    ))}
  </>
);

// Statistics Component with Skeleton
const StaffStatistics = ({ staffData, isLoading }: { staffData: Staff[], isLoading: boolean }) => {
  const stats = useMemo(() => {
    const total = staffData.length;
    const teachingStaff = staffData.filter(s => s.category === 'teaching');
    const nonTeachingStaff = staffData.filter(s => s.category !== 'teaching');
    
    const available = teachingStaff.filter(s => s.dutyStatus === 'available').length;
    const ml = teachingStaff.filter(s => s.dutyStatus === 'ml').length;
    const releaved = teachingStaff.filter(s => s.dutyStatus === 'releaved').length;

    const teaching = teachingStaff.length;
    const squad = staffData.filter(s => s.category === 'squad').length;
    const committee = staffData.filter(s => s.category === 'committee').length;
    const blockIncharge = staffData.filter(s => s.category === 'block_incharge').length;

    // Calculate average experience for teaching staff only
    const totalTeachingExperience = teachingStaff.reduce((sum, staff) => 
      sum + calculateYearsOfExperience(staff.doj), 0
    );
    const averageExperience = teaching > 0 ? (totalTeachingExperience / teaching).toFixed(1) : '0.0';

    // Experience distribution for teaching staff only
    const experienceDistribution = {
      veteran: teachingStaff.filter(staff => calculateYearsOfExperience(staff.doj) >= 20).length,
      senior: teachingStaff.filter(staff => {
        const exp = calculateYearsOfExperience(staff.doj);
        return exp >= 10 && exp < 20;
      }).length,
      mid: teachingStaff.filter(staff => {
        const exp = calculateYearsOfExperience(staff.doj);
        return exp >= 5 && exp < 10;
      }).length,
      junior: teachingStaff.filter(staff => calculateYearsOfExperience(staff.doj) < 5).length,
    };

    return {
      total,
      teaching,
      nonTeaching: nonTeachingStaff.length,
      available,
      ml,
      releaved,
      squad,
      committee,
      blockIncharge,
      averageExperience,
      experienceDistribution
    };
  }, [staffData]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="p-3">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton className="h-6 w-12" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-4 w-4 rounded-full" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (staffData.length === 0) return null;

  return (
    <div className="space-y-4 mb-6">
      {/* Basic Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total Staff</p>
            </div>
            <Users className="h-4 w-4 text-muted-foreground" />
          </div>
        </Card>
        <Card className="p-3 border-2 border-blue-200 bg-blue-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-blue-700">{stats.teaching}</p>
              <p className="text-xs text-blue-600 font-medium">Teaching Staff</p>
              <p className="text-xs text-blue-500">(Duty Eligible)</p>
            </div>
            <BookOpen className="h-4 w-4 text-blue-600" />
          </div>
        </Card>
        <Card className="p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-green-600">{stats.available}</p>
              <p className="text-xs text-muted-foreground">Available</p>
              <p className="text-xs text-green-500">(Teaching Only)</p>
            </div>
            <UserCheck className="h-4 w-4 text-green-600" />
          </div>
        </Card>
        <Card className="p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-gray-600">{stats.nonTeaching}</p>
              <p className="text-xs text-muted-foreground">Non-Teaching</p>
              <p className="text-xs text-gray-500">(Not for Duty)</p>
            </div>
            <Users className="h-4 w-4 text-gray-600" />
          </div>
        </Card>
      </div>

      {/* Experience Stats - Teaching Staff Only */}
      {stats.teaching > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="p-3 border-2 border-blue-200 bg-blue-50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl font-bold text-blue-700">{stats.averageExperience}</p>
                <p className="text-xs text-blue-600">Avg Exp (yrs)</p>
                <p className="text-xs text-blue-500">Teaching Staff</p>
              </div>
              <Calendar className="h-4 w-4 text-blue-600" />
            </div>
          </Card>
          <Card className="p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl font-bold text-purple-600">{stats.experienceDistribution.veteran}</p>
                <p className="text-xs text-muted-foreground">20+ years</p>
              </div>
              <Badge variant="outline" className="bg-purple-100 text-purple-800">Veteran</Badge>
            </div>
          </Card>
          <Card className="p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl font-bold text-blue-600">{stats.experienceDistribution.senior}</p>
                <p className="text-xs text-muted-foreground">10-19 years</p>
              </div>
              <Badge variant="outline" className="bg-blue-100 text-blue-800">Senior</Badge>
            </div>
          </Card>
          <Card className="p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl font-bold text-green-600">{stats.experienceDistribution.mid}</p>
                <p className="text-xs text-muted-foreground">5-9 years</p>
              </div>
              <Badge variant="outline" className="bg-green-100 text-green-800">Mid</Badge>
            </div>
          </Card>
          <Card className="p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl font-bold text-yellow-600">{stats.experienceDistribution.junior}</p>
                <p className="text-xs text-muted-foreground">0-4 years</p>
              </div>
              <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Junior</Badge>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// Load More Sentinel Component
const LoadMoreSentinel = ({ onLoadMore, isLoadingMore }: { onLoadMore: () => void; isLoadingMore: boolean }) => {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sentinelRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoadingMore) {
          onLoadMore();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [onLoadMore, isLoadingMore]);

  return (
    <div ref={sentinelRef} className="py-4 text-center">
      {isLoadingMore && <Loader2 className="h-4 w-4 animate-spin inline mr-2" />}
      <span className="text-sm text-muted-foreground">
        {isLoadingMore ? 'Loading more staff...' : 'Scroll to load more'}
      </span>
    </div>
  );
};

export const StaffManagement: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    staffData,
    selectedStaff,
    isLoading,
    staffDataLoaded
  } = useAppSelector((state) => state.examSchedule);

  const [filterCategory, setFilterCategory] = useState<StaffCategory | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<DutyStatus | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleCount, setVisibleCount] = useState(50);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Use deferred values for smoother filtering and search
  const deferredFilterCategory = useDeferredValue(filterCategory);
  const deferredFilterStatus = useDeferredValue(filterStatus);
  const deferredSearchTerm = useDeferredValue(searchTerm);

  // Load staff data only when component mounts and data isn't loaded
  useEffect(() => {
    if (!staffDataLoaded && !isLoading) {
      dispatch(loadStaffData());
    }
  }, [dispatch, staffDataLoaded, isLoading]);

  // Reset visible count when filters change
  useEffect(() => {
    setVisibleCount(50);
  }, [deferredFilterCategory, deferredFilterStatus, deferredSearchTerm]);

  const filteredStaff = useMemo(() => {
    if (!staffDataLoaded) return [];

    return staffData.filter(staff => {
      // Category filter
      if (deferredFilterCategory !== 'all' && staff.category !== deferredFilterCategory) return false;

      // Status filter (only applicable for teaching staff)
      if (deferredFilterStatus !== 'all' && staff.dutyStatus !== deferredFilterStatus) {
        // For non-teaching staff, if filtering by status, exclude them unless showing all
        if (staff.category !== 'teaching') return false;
        return staff.dutyStatus === deferredFilterStatus;
      }

      // Search filter
      if (deferredSearchTerm) {
        const term = deferredSearchTerm.toLowerCase();
        return (
          staff.staffname.toLowerCase().includes(term) ||
          staff.department.toLowerCase().includes(term) ||
          (staff.incharge && staff.incharge.toLowerCase().includes(term)) ||
          staff.designation.toLowerCase().includes(term)
        );
      }

      return true;
    });
  }, [staffData, deferredFilterCategory, deferredFilterStatus, deferredSearchTerm, staffDataLoaded]);

  // Get only the visible staff for rendering
  const visibleStaff = useMemo(() => {
    return filteredStaff.slice(0, visibleCount);
  }, [filteredStaff, visibleCount]);

  // Only teaching staff can be selected
  const selectableStaff = useMemo(() => 
    visibleStaff.filter(staff => staff.category === 'teaching'), 
    [visibleStaff]
  );

  const isAllSelected = selectedStaff.length === selectableStaff.length && selectableStaff.length > 0;

  const handleSelectAll = useCallback(() => {
    if (isAllSelected) {
      dispatch(clearSelection());
    } else {
      // Only select teaching staff
      dispatch(setSelectedStaff(selectableStaff.map(s => s._id)));
    }
  }, [isAllSelected, selectableStaff, dispatch]);

  const handleToggleSelection = useCallback((staffId: string) => {
    const staff = staffData.find(s => s._id === staffId);
    // Only allow selection of teaching staff
    if (staff && staff.category !== 'teaching') {
      return;
    }
    
    const newSelected = selectedStaff.includes(staffId)
      ? selectedStaff.filter(id => id !== staffId)
      : [...selectedStaff, staffId];
    dispatch(setSelectedStaff(newSelected));
  }, [selectedStaff, staffData, dispatch]);

  const handleUpdateCategory = useCallback((staffId: string, category: StaffCategory) => {
    dispatch(updateStaffProperty({ staffId, property: 'category', value: category }));
    
    // If changing from teaching to non-teaching, remove from selection and reset duty status
    const staff = staffData.find(s => s._id === staffId);
    if (staff && staff.category === 'teaching' && category !== 'teaching') {
      // Remove from selected staff
      const newSelected = selectedStaff.filter(id => id !== staffId);
      dispatch(setSelectedStaff(newSelected));
      
      // Reset duty status for non-teaching staff
      dispatch(updateStaffProperty({ staffId, property: 'dutyStatus', value: 'available' }));
      dispatch(updateStaffProperty({ staffId, property: 'incharge', value: '' }));
    }
  }, [dispatch, staffData, selectedStaff]);

  const handleUpdateDutyStatus = useCallback((staffId: string, dutyStatus: DutyStatus) => {
    const staff = staffData.find(s => s._id === staffId);
    // Only allow duty status changes for teaching staff
    if (staff && staff.category === 'teaching') {
      dispatch(updateStaffProperty({ staffId, property: 'dutyStatus', value: dutyStatus }));
    }
  }, [dispatch, staffData]);

  const handleUpdateIncharge = useCallback((staffId: string, incharge: string) => {
    const staff = staffData.find(s => s._id === staffId);
    // Only allow incharge updates for teaching staff
    if (staff && staff.category === 'teaching') {
      dispatch(updateStaffProperty({ staffId, property: 'incharge', value: incharge }));
    }
  }, [dispatch, staffData]);

  const handleRemoveStaff = useCallback((staffId: string) => {
    dispatch(removeStaff(staffId));
  }, [dispatch]);

  const handleRemoveSelected = useCallback(() => {
    dispatch(removeSelectedStaff());
  }, [dispatch]);

  const handleAddSampleStaff = useCallback(() => {
    const newStaff: StaffAssign = {
      _id: `staff-${Date.now()}`,
      staffname: `New Staff ${staffData.length + 1}`,
      department: 'Computer Science',
      designation: 'Assistant Professor',
      category: 'teaching', // Default to teaching staff
      dutyStatus: 'available',
      years_of_experience: 0,
      doj: new Date().toISOString().split('T')[0],
      incharge: ''
    };
    dispatch(addStaff(newStaff));
  }, [dispatch, staffData.length]);

  const handleLoadMore = useCallback(() => {
    if (visibleCount >= filteredStaff.length || isLoadingMore) return;

    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount(prev => Math.min(prev + 50, filteredStaff.length));
      setIsLoadingMore(false);
    }, 300);
  }, [visibleCount, filteredStaff.length, isLoadingMore]);

  const clearFilters = useCallback(() => {
    setFilterCategory('all');
    setFilterStatus('all');
    setSearchTerm('');
    setVisibleCount(50);
  }, []);

  const hasMoreStaff = visibleCount < filteredStaff.length;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Staff Management
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        </CardTitle>
        <CardDescription>
          Manage staff categories and roles. <strong className="text-blue-600">Only teaching staff are eligible for exam duties.</strong>
          {!isLoading && staffDataLoaded && ` (${staffData.length} staff members)`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Statistics with Skeleton */}
        <StaffStatistics staffData={staffData} isLoading={isLoading} />

        {/* Filters and Actions */}
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-end">
          <div className="flex flex-col sm:flex-row gap-4 flex-wrap">
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                placeholder="Search by name, department, designation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-48"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={filterCategory}
                onValueChange={(value: StaffCategory | 'all') => setFilterCategory(value)}
                disabled={isLoading}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="teaching">Teaching Staff</SelectItem>
                  <SelectItem value="squad">Squad Members</SelectItem>
                  <SelectItem value="committee">Committee Members</SelectItem>
                  <SelectItem value="block_incharge">Block Incharge</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Duty Status</Label>
              <Select
                value={filterStatus}
                onValueChange={(value: DutyStatus | 'all') => setFilterStatus(value)}
                disabled={isLoading}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="ml">ML</SelectItem>
                  <SelectItem value="releaved">Releaved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={clearFilters} disabled={isLoading}>
                Clear Filters
              </Button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                disabled={isLoading || selectableStaff.length === 0}
              >
                {isAllSelected ? 'Deselect All' : 'Select All'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => dispatch(clearSelection())}
                disabled={isLoading || selectedStaff.length === 0}
              >
                Clear Selection
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleAddSampleStaff}
                disabled={isLoading}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Teaching Staff
              </Button>
              {selectedStaff.length > 0 && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleRemoveSelected}
                  disabled={isLoading}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Remove Selected ({selectedStaff.length})
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Information Alert */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-blue-800">
            <BookOpen className="h-4 w-4" />
            <span className="text-sm font-medium">Duty Assignment Information</span>
          </div>
          <p className="text-sm text-blue-700 mt-1">
            Only <strong>Teaching Staff</strong> are eligible for exam duty assignment. 
            Other categories (Squad, Committee, Block Incharge) are for administrative purposes only.
          </p>
        </div>

        {/* Staff Table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={handleSelectAll}
                    disabled={isLoading || selectableStaff.length === 0}
                    aria-label="Select all teaching staff"
                  />
                </TableHead>
                <TableHead>Name & Department</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>In-charge</TableHead>
                <TableHead>Experience</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <LoadingSkeleton />
              ) : visibleStaff.length > 0 ? (
                <>
                  {visibleStaff.map((staff) => (
                    <StaffRow
                      key={staff._id}
                      staff={staff}
                      isSelected={selectedStaff.includes(staff._id)}
                      onToggleSelection={handleToggleSelection}
                      onUpdateCategory={handleUpdateCategory}
                      onUpdateDutyStatus={handleUpdateDutyStatus}
                      onUpdateIncharge={handleUpdateIncharge}
                      onRemove={handleRemoveStaff}
                    />
                  ))}

                  {/* Load More Sentinel */}
                  {hasMoreStaff && (
                    <TableRow>
                      <TableCell colSpan={7} className="p-0">
                        <LoadMoreSentinel
                          onLoadMore={handleLoadMore}
                          isLoadingMore={isLoadingMore}
                        />
                      </TableCell>
                    </TableRow>
                  )}
                </>
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {staffDataLoaded ? 'No staff members found matching your filters' : 'Loading staff data...'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Summary */}
        {staffDataLoaded && (
          <div className="text-sm text-muted-foreground text-center">
            Showing {visibleStaff.length} of {filteredStaff.length} staff members
            {filteredStaff.length > visibleStaff.length && ` • ${filteredStaff.length - visibleStaff.length} more to load`}
            {selectedStaff.length > 0 && ` • ${selectedStaff.length} teaching staff selected for duty`}
          </div>
        )}

        {/* Manual Load More Button for Mobile */}
        {hasMoreStaff && (
          <div className="flex justify-center lg:hidden">
            <Button
              variant="outline"
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="w-full max-w-xs"
            >
              {isLoadingMore ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Loading...
                </>
              ) : (
                `Load More (${filteredStaff.length - visibleCount} remaining)`
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StaffManagement;
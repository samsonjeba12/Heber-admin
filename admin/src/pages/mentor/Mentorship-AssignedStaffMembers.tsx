/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useMemo, useCallback, useRef } from "react"; 
import { useAppSelector } from "@/lib/hooks";
import type { RootState } from "@/lib/store";
import type { IMentee, IStaffMentor } from "@/types/mentorship";

// Shadcn UI Components
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription 
} from "@/components/ui/dialog";
import { 
  Users, 
  Mail, 
  Calendar,
  BookOpen,
  UserCheck,
  ArrowRight
} from "lucide-react";

// Optimized image component with preloading
const OptimizedMenteeAvatar = React.memo(({ 
  studentId, 
  studentName 
}: { 
  studentId: number; 
  studentName: string; 
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  const imageUrl = `http://117.232.64.75/photos/uploads/${studentId}`;
  
  return (
    <div className="w-24 h-24 rounded bg-primary/10 flex items-center justify-center border">
      {!imageError ? (
        <>
          <img 
            src={imageUrl}
            alt={studentName}
            className={`w-24 h-24 rounded object-cover object-top transition-opacity duration-200 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
          />
          {!imageLoaded && (
            <div className="absolute w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <span className="text-muted-foreground text-xs">Loading...</span>
            </div>
          )}
        </>
      ) : (
        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
          <span className="text-primary font-semibold text-sm">
            {studentName?.charAt(0) || 'S'}
          </span>
        </div>
      )}
    </div>
  );
});

// Virtualized list for large datasets
const VirtualizedMenteeList = React.memo(({ 
  mentees 
}: { 
  mentees: IMentee[]; 
}) => {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  if (mentees.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <Users className="h-12 w-12 mb-4 opacity-50" />
          <p className="text-lg">No mentees assigned yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <ScrollArea 
      ref={scrollAreaRef}
      className="h-[calc(80vh-120px)]"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4">
        {mentees.map((mentee) => (
          <MenteeCard key={mentee._id} mentee={mentee} />
        ))}
      </div>
    </ScrollArea>
  );
});

const MenteeCard = React.memo(({ mentee }: { mentee: IMentee }) => {
  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardContent className="flex justify-center items-center gap-4 p-4">
        <div className="flex items-start gap-4 w-full">
          {/* Student Avatar */}
          <div className="shrink-0">
            <OptimizedMenteeAvatar 
              studentId={mentee.student_id} 
              studentName={mentee.student_name} 
            />
          </div>

          {/* Student Info */}
          <div className="flex-1 min-w-0 space-y-2">
            <h4 className="font-semibold text-sm leading-tight">
              {mentee.student_name}
            </h4>

            <div className="space-y-1 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="font-medium">Roll No:</span>
                <span>{mentee.student_id}</span>
              </div>

              <div className="flex items-center gap-2">
                <Mail className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  {mentee.student_email || "No email"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="h-3 w-3 shrink-0" />
                <span>
                  Assigned: {new Date(mentee.assigned_at).toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <BookOpen className="h-3 w-3 shrink-0" />
                <span>
                  {mentee.sessions?.length || 0} sessions
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge 
                variant={mentee.active_status ? "default" : "secondary"} 
                className="text-xs"
              >
                {mentee.active_status ? "Active" : "Inactive"}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

const MenteeModal = React.memo(({ 
  isOpen, 
  onClose, 
  staff, 
  mentees 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  staff: IStaffMentor | null; 
  mentees: IMentee[]; 
}) => {
  if (!isOpen || !staff) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5" />
            {staff.staff_name}
          </DialogTitle>
          <DialogDescription>
            {staff.designation} • {staff.department} • {staff.stream} • {staff.shift}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0 flex flex-col mt-4">
          <div className="flex items-center justify-between mb-4 shrink-0">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Users className="h-4 w-4" />
              Assigned Mentees ({mentees.length})
            </h3>
            <Badge variant={mentees.length === 0 ? "secondary" : "default"}>
              {mentees.length} / {staff.max_students} capacity
            </Badge>
          </div>

          <VirtualizedMenteeList mentees={mentees} />
        </div>
      </DialogContent>
    </Dialog>
  );
}, (prev, next) =>
  prev.isOpen === next.isOpen &&
  prev.staff?.staff_id === next.staff?.staff_id &&
  prev.mentees.length === next.mentees.length
);

// Optimized staff card component
const StaffCard = React.memo(({ 
  staff, 
  onOpenModal 
}: { 
  staff: IStaffMentor & { totalMentees: number; mentees: IMentee[] };
  onOpenModal: (staff: IStaffMentor & { mentees: IMentee[] }) => void;
}) => {
  const utilization = staff.max_students! > 0 
    ? Math.min((staff.totalMentees / staff.max_students!) * 100, 100) 
    : 0;
  
  const progressColor = staff.totalMentees === 0 
    ? 'bg-muted-foreground/30' 
    : staff.totalMentees >= staff.max_students! 
      ? 'bg-destructive'
      : 'bg-primary';

  return (
    <Card 
      className="cursor-pointer transition-all hover:shadow-md hover:border-primary/20 group"
      onClick={() => onOpenModal(staff)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-base leading-tight group-hover:text-primary transition-colors">
              {staff.staff_name}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {staff.designation}
            </p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Mail className="h-3 w-3" />
              <span className="truncate">{staff.staff_email}</span>
            </div>
          </div>
          <Badge 
            variant={staff.active_status ? "default" : "secondary"} 
            className="shrink-0"
          >
            {staff.active_status ? "Active" : "Inactive"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-1">
          <Badge variant="outline" className="text-xs">
            {staff.stream}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {staff.shift}
          </Badge>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">
              {staff.totalMentees} / {staff.max_students} mentees
            </span>
          </div>
          
          {staff.totalMentees > 0 && (
            <Button variant="ghost" size="sm" className="h-8 px-2 group-hover:bg-primary/10">
              <ArrowRight className="h-3 w-3" />
            </Button>
          )}
        </div>

        {staff.max_students! > 0 && (
          <div className="space-y-1">
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${progressColor}`}
                style={{ width: `${utilization}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{Math.round(utilization)}% utilized</span>
              <span>{staff.max_students! - staff.totalMentees} slots available</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
});

/* -------------------------------------------------------------
   MAIN COMPONENT - OPTIMIZED
------------------------------------------------------------- */
const MenteeAssign: React.FC = () => { 
  const { user } = useAppSelector((state: RootState) => state.auth);
  const { availableStaff } = useAppSelector((state: RootState) => state.mentorship);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<IStaffMentor | null>(null);

  // Memoized staff data processing
  const staffWithMentees = useMemo(() => {
    return availableStaff.map(staff => {
      let totalMentees = 0;
      const allMentees: IMentee[] = [];

      staff.assigned_students?.batches?.forEach(batch => {
        totalMentees += batch.students.length;
        allMentees.push(...batch.students);
      });

      return {
        ...staff,
        totalMentees,
        mentees: allMentees
      };
    });
  }, [availableStaff]);

  // Memoized sorted staff
  const sortedStaff = useMemo(() => {
    return [...staffWithMentees].sort((a, b) => b.totalMentees - a.totalMentees);
  }, [staffWithMentees]);

  // Optimized modal handlers
  const openModal = useCallback((staff: IStaffMentor & { mentees: IMentee[] }) => {
    setSelectedStaff(staff);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    // Delay clearing selected staff to avoid flicker
    setTimeout(() => setSelectedStaff(null), 300);
  }, []);

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Mentorship Dashboard</h1>
        <p className="text-muted-foreground">
          Manage and view mentor-mentee assignments for the {user?.department} Department
        </p>
      </div>

      {/* Staff Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <UserCheck className="h-5 w-5" />
            Teaching Staff
          </h2>
          <Badge variant="outline" className="text-sm">
            {sortedStaff.length} mentors
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedStaff.map((staff) => (
            <StaffCard 
              key={staff.staff_id} 
              staff={staff} 
              onOpenModal={openModal}
            />
          ))}
        </div>

        {sortedStaff.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Users className="h-16 w-16 mb-4 opacity-50" />
              <p className="text-lg font-medium">No staff members found</p>
              <p className="text-sm">Staff data will appear here once available</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Modal */}
      <MenteeModal
        isOpen={isModalOpen}
        onClose={closeModal}
        staff={selectedStaff}
         mentees={selectedStaff?.assigned_students?.batches?.flatMap(batch => batch.students) || []}
      />
    </div>
  );
};

export default React.memo(MenteeAssign);
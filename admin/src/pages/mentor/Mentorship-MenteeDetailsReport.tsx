/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Download,
  Search,
  Filter,
  RefreshCw,
  Users,
  Phone,
  Calendar

} from 'lucide-react';
import type { RootState } from '@/lib/store';
import type { IDepartmentSessionsResponse, ISessionData } from '@/types/mentorship';
import type { Student } from '@/types/student';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Extend jsPDF with autoTable function
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

interface Assignment {
  studentId: string;
  staffId: string;
  studentName: string;
  staffName: string;
  assignedAt: string;
}

interface Mentee {
  rollNo: string;
  name: string;
  stream: string;
  degree: string;
  semester: string;
  email: string;
  phone: string;
  assignedAt: string;
}

const MenteeDetails: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { students } = useSelector((state: RootState) => state.students);
  const { departmentSessions } = useSelector((state: RootState) => state.mentorship);

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [streamFilter, setStreamFilter] = useState('all');

  // Transform department sessions to assignments
  const transformSessionsToAssignments = useCallback((sessionsData: IDepartmentSessionsResponse | "Not Data Found"): Assignment[] => {
    if (sessionsData === "Not Data Found" || !sessionsData.success || !sessionsData.data) {
      return [];
    }

    const assignmentMap = new Map<string, Assignment>();

    sessionsData.data.forEach((session: ISessionData) => {
      const key = `${session.student_id}-${user?.staffId}`;

      if (!assignmentMap.has(key)) {
        assignmentMap.set(key, {
          studentId: session.student_id.toString(),
          staffId: user?.staffId || '',
          studentName: session.student_name,
          staffName: user?.staffname || '',
          assignedAt: session.createdAt || new Date().toISOString()
        });
      }
    });

    return Array.from(assignmentMap.values());
  }, [user?.staffId, user?.staffname]);

  // Helper function to get degree name from student data
  const getDegree = useCallback((student: Student): string => {
    return student.current_academic.program_name || 'Unknown Degree';
  }, []);

  // Load assignments from departmentSessions
  useEffect(() => {
    const loadAssignments = () => {
      try {
        if (departmentSessions && departmentSessions !== "Not Data Found") {
          const assignmentsData = transformSessionsToAssignments(departmentSessions);
          setAssignments(assignmentsData);
        } else {
          setAssignments([]);
        }
      } catch (error) {
        console.error('Error loading assignments:', error);
        setAssignments([]);
      } finally {
        setLoading(false);
      }
    };

    loadAssignments();
  }, [departmentSessions, transformSessionsToAssignments]);

  // Get assigned mentees for the current staff member
  const assignedMentees = useMemo((): Mentee[] => {
    if (!user?.staffId || !assignments.length) return [];

    return assignments
      .filter(assignment => assignment.staffId === user.staffId)
      .map(assignment => {
        const student = students.find((s: Student) =>
          s.roll_no.toString() === assignment.studentId
        );

        if (!student) {
          return {
            rollNo: assignment.studentId,
            name: assignment.studentName,
            stream: 'Unknown Stream',
            degree: 'Unknown Degree',
            phone: 'No phone',
            assignedAt: assignment.assignedAt
          };
        }

        return {
          rollNo: assignment.studentId,
          name: student.name || assignment.studentName,
          stream: student.stream || 'Unknown Stream',
          degree: getDegree(student),
          phone: student.contact?.mobile_no?.toString() || 'No phone',
          assignedAt: assignment.assignedAt
        };
      })
      .filter((mentee): mentee is Mentee => mentee !== undefined && mentee !== null);
  }, [assignments, user?.staffId, students, getDegree]);

  // Filter mentees based on search and stream filter
  const filteredMentees = useMemo(() => {
    return assignedMentees.filter(mentee => {
      const matchesSearch = mentee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mentee.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mentee.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStream = streamFilter === 'all' || mentee.stream === streamFilter;
      return matchesSearch && matchesStream;
    });
  }, [assignedMentees, searchTerm, streamFilter]);


  // PDF download function (same as your provided code)
  const downloadPDF = () => {
    const doc = new jsPDF();
    const menteesToExport =
      searchTerm || streamFilter !== "all" ? filteredMentees : assignedMentees;

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // --LOGO---
    const img = new Image();
    img.src = '/assets/college-logo.png';
    doc.addImage(img, 'PNG', 20, 10, 20, 20);

    // --- HEADER ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("BISHOP HEBER COLLEGE (AUTONOMOUS)", pageWidth / 2, 20, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Details of Mentee - Report", pageWidth / 2, 32, { align: "center" });

    // Divider line
    doc.setLineWidth(0.5);
    doc.line(20, 38, pageWidth - 20, 38);

    // --- MENTOR INFO BOX ---
    let y = 48;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Mentor Details", 20, y);

    y += 6;
    doc.setLineWidth(0.3);
    doc.rect(20, y, pageWidth - 40, 22);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Mentor Name   : ${user?.staffname || "N/A"}`, 25, y + 7);
    doc.text(`Staff ID      : ${user?.staffId || "N/A"}`, 25, y + 14);
    doc.text(`Generated On  : ${new Date().toLocaleDateString()}`, pageWidth / 2, y + 7);
    doc.text(`Academic Year : 2024-2025`, pageWidth / 2, y + 14);

    y += 32;

    // SUMMARY
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(`Total Mentees: ${menteesToExport.length}`, 20, y);

    y += 10;

    // --- TABLE DESIGN ---
    autoTable(doc, {
      startY: y,
      head: [["Roll No", "Name", "Stream", "Degree", "Contact", "Assigned Date"]],
      body: menteesToExport.map((m) => [
        m.rollNo,
        m.name,
        m.stream,
        m.degree,
        m.phone,
        new Date(m.assignedAt).toLocaleDateString(),
      ]),

      theme: "plain",
      styles: {
        fontSize: 9,
        cellPadding: 4,
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.2,
      },
      headStyles: {
        fontStyle: "bold",
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        lineWidth: 0.4,
      },
      bodyStyles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
      },

      didDrawPage: (data) => {
        // --- FOOTER ---
        const footerY = pageHeight - 30;

        // Signature lines
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);

        doc.line(pageWidth / 2 - 60, footerY, pageWidth / 2 - 20, footerY);
        doc.line(pageWidth / 2 + 20, footerY, pageWidth / 2 + 60, footerY);

        doc.setFontSize(8);
        doc.text("Head of Department", pageWidth / 2 - 40, footerY + 5, { align: "center" });
        doc.text("Mentor Signature", pageWidth / 2 + 40, footerY + 5, { align: "center" });

        // Page number
        doc.setFontSize(8);
        doc.text(
          `Page ${data.pageNumber} of ${doc.getNumberOfPages()}`,
          pageWidth / 2,
          pageHeight - 5,
          { align: "center" }
        );
      },
    });

    doc.save(
      `BHC-Mentee-List-${user?.staffname || "mentor"}-${new Date()
        .toISOString()
        .split("T")[0]}.pdf`
    );
  };


  // Mobile Card View Component
  const MobileMenteeCard = ({ mentee }: { mentee: Mentee }) => (
    <Card className="mb-4 border shadow-sm">
      <CardContent className="p-4 space-y-3">
        {/* Header with Roll No and Stream */}
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <h3 className="font-semibold text-gray-900">{mentee.name}</h3>
            <p className="text-sm text-muted-foreground">Roll No: {mentee.rollNo}</p>
          </div>
          <Badge variant="outline" className="text-xs">
            {mentee.stream}
          </Badge>
        </div>

        {/* Degree and Semester */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="space-y-1">
            <p className="font-medium">Degree</p>
            <p className="text-gray-600">{mentee.degree}</p>
          </div>
        </div>

        {/* Contact Information */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span className="text-gray-600">{mentee.phone}</span>
          </div>
        </div>

        {/* Assigned Date */}
        <div className="flex items-center gap-2 text-sm pt-2 border-t">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-gray-600">
            Assigned: {new Date(mentee.assignedAt).toLocaleDateString()}
          </span>
        </div>
      </CardContent>
    </Card>
  );

  // Tablet Card View Component
  const TabletMenteeCard = ({ mentee }: { mentee: Mentee }) => (
    <Card className="mb-4 border shadow-sm">
      <CardContent className="p-4">
        <div className="grid grid-cols-3 gap-4">
          {/* Left Column - Basic Info */}
          <div className="space-y-2">
            <div className="space-y-1">
              <h3 className="font-semibold text-gray-900">{mentee.name}</h3>
              <p className="text-sm text-muted-foreground">Roll No: {mentee.rollNo}</p>
            </div>
            <Badge variant="outline" className="text-xs">
              {mentee.stream}
            </Badge>
          </div>

          {/* Middle Column - Academic Info */}
          <div className="space-y-2">
            <div className="space-y-1">
              <p className="text-sm font-medium">Degree</p>
              <p className="text-sm text-gray-600">{mentee.degree}</p>
            </div>
          </div>

          {/* Right Column - Contact & Date */}
          <div className="space-y-2">
            <div className="space-y-1">
              <p className="text-sm font-medium">Contact</p>
              <p className="text-sm text-gray-600">{mentee.phone}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Assigned</p>
              <p className="text-sm text-gray-600">
                {new Date(mentee.assignedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4 sm:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center items-center h-64">
            <div className="flex flex-col items-center gap-3">
              <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              <div className="text-lg text-muted-foreground">Loading mentee data...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6">
      <div className="w-auto mx-auto space-y-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Mentee Details</h1>
            <p className="text-muted-foreground text-sm sm:text-base">
              Manage and view details of your assigned mentees
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="px-3 py-1.5 text-sm">
              <Users className="h-4 w-4 mr-1" />
              {assignedMentees.length} Mentee{assignedMentees.length !== 1 ? 's' : ''}
            </Badge>
          </div>
        </div>

        {/* Filters Card */}
        <Card className="border shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters & Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              {/* Search Input */}
              <div className="space-y-2 lg:col-span-2">
                <Label htmlFor="search" className="text-sm font-medium">
                  Search Mentees
                </Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Search by name, roll number, or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Actions
                </Label>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm('');
                      setStreamFilter('all');
                    }}
                    className="flex-1"
                    size="sm"
                  >
                    Clear
                  </Button>
                  <Button
                    onClick={downloadPDF}
                    disabled={assignedMentees.length === 0}
                    className="flex-1 bg-gray-900 hover:bg-gray-800 text-white"
                    size="sm"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    PDF
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Card */}
        <Card className="border shadow-sm">
          <CardHeader>
            <CardTitle>Assigned Mentees</CardTitle>
            <CardDescription>
              {filteredMentees.length} of {assignedMentees.length} mentees shown here
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredMentees.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
                <div className="text-muted-foreground text-lg">
                  {assignedMentees.length === 0
                    ? "No mentees have been assigned to you yet."
                    : "No mentees match your current filters."
                  }
                </div>
                {assignedMentees.length === 0 && (
                  <p className="text-muted-foreground mt-2">
                    Mentees will appear here once they are assigned to you.
                  </p>
                )}
              </div>
            ) : (
              <>
                {/* Mobile View (hidden on md and above) */}
                <div className="block md:hidden">
                  {filteredMentees.map((mentee) => (
                    <MobileMenteeCard key={mentee.rollNo} mentee={mentee} />
                  ))}
                </div>

                {/* Tablet View (hidden on lg and above) */}
                <div className="hidden md:block lg:hidden">
                  {filteredMentees.map((mentee) => (
                    <TabletMenteeCard key={mentee.rollNo} mentee={mentee} />
                  ))}
                </div>

                {/* Desktop Table View (hidden on lg and below) */}
                <div className="hidden lg:block rounded-lg overflow-hidden border">
                  <Table>
                    <TableHeader className="bg-gray-50">
                      <TableRow>
                        <TableHead className="font-semibold">Roll Number</TableHead>
                        <TableHead className="font-semibold">Name</TableHead>
                        <TableHead className="font-semibold">Stream</TableHead>
                        <TableHead className="font-semibold">Degree</TableHead>
                        <TableHead className="font-semibold">Contact</TableHead>
                        <TableHead className="font-semibold">Assigned Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredMentees.map((mentee) => (
                        <TableRow key={mentee.rollNo} className="hover:bg-gray-50">
                          <TableCell className="font-medium">{mentee.rollNo}</TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-semibold">{mentee.name}</span>
                              <span className="text-sm text-muted-foreground">{mentee.email}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {mentee.stream}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">{mentee.degree}</TableCell>
                          <TableCell className="text-sm">
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              {mentee.phone}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              {new Date(mentee.assignedAt).toLocaleDateString()}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MenteeDetails;
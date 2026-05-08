/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Eye,
  User,
  MessageSquare,
  Star,
  FileText,
  Download,
  Search,
  Calendar,
  Filter,
} from 'lucide-react';
import { format } from 'date-fns';
import { useAppSelector } from '@/lib/hooks';
import type { RootState } from '@/lib/store';
import jsPDF from 'jspdf';

// Define the form type for better type safety
interface MentorForm {
  studentRollNo: number;
  studentName: string;
  studentEmail: string | null;
  staffName: string;
  staffId: string;
  dateOfMeeting: string | null;
  nextMeetingDate: string | null;
  mentorFeedback: string;
  status: string;
  submittedAt: string;
  mattersDiscussed: {
    attendance: string;
    academicPerformance: string;
    arrears: string;
    personalGoals: string;
    professionalGoals: string;
    talents: string;
    others: string;
    othersSpecify: string;
  };
  positiveTraits: string;
  correctiveMeasures: string;
}

const MentorStudentSystem = () => {
  // Using the data from your mentorship state 
  const { departmentSessions, sessionsLoading } = useAppSelector((state: RootState) => state.mentorship);
  const { user } = useAppSelector((state: RootState) => state.auth);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // Transform the data to match your table structure
  const transformSessionData = (session: any): MentorForm => {
    const mattersDiscussed = Array.isArray(session.details_matters)
      ? session.details_matters[0]
      : session.details_matters || {};

    // Handle the case where details_matters is a string array or empty
    if (typeof mattersDiscussed === 'string' || !mattersDiscussed) {
      return {
        studentRollNo: session.student_id,
        studentName: session.student_name,
        studentEmail: session.student_email,
        staffName: user?.staffname || 'Mentor',
        staffId: user?.staffId || 'MENTOR001',
        dateOfMeeting: session.session_date,
        nextMeetingDate: session.next_session_date || null,
        mentorFeedback: session.mentor_feedback,
        status: session.status,
        submittedAt: session.createdAt,
        mattersDiscussed: {
          attendance: 'Not specified',
          academicPerformance: 'Not specified',
          arrears: 'Not specified',
          personalGoals: 'Not specified',
          professionalGoals: 'Not specified',
          talents: 'Not specified',
          others: 'Not specified',
          othersSpecify: 'Not specified'
        },
        positiveTraits: session.positive_traits,
        correctiveMeasures: session.corrective_measures
      };
    }

    return {
      studentRollNo: session.student_id,
      studentName: session.student_name,
      studentEmail: session.student_email,
      staffName: user?.staffname || 'Mentor',
      staffId: user?.staffId || 'MENTOR001',
      dateOfMeeting: session.session_date,
      nextMeetingDate: session.next_session_date || null,
      mentorFeedback: session.mentor_feedback,
      status: session.status,
      submittedAt: session.createdAt,
      mattersDiscussed: {
        attendance: mattersDiscussed.attendance,
        academicPerformance: mattersDiscussed.academicPerformance,
        arrears: mattersDiscussed.arrears,
        personalGoals: mattersDiscussed.personalGoals,
        professionalGoals: mattersDiscussed.professionalGoals,
        talents: mattersDiscussed.talents,
        others: mattersDiscussed.others,
        othersSpecify: mattersDiscussed.othersSpecify
      },
      positiveTraits: session.positive_traits,
      correctiveMeasures: session.corrective_measures
    };
  };

  // Check if departmentSessions is the actual data or "Not Data Found"
  const hasData = departmentSessions !== "Not Data Found" && departmentSessions?.data;

  const mentorForms = useMemo(() => {
    return hasData
      ? departmentSessions.data.map(transformSessionData)
      : [];
  }, [departmentSessions, hasData]);

  const totalSessions = hasData ? departmentSessions.total_sessions : 0;

  // Filter forms based on search and filters
  const filteredForms = useMemo(() => {
    return mentorForms.filter(form => {
      const matchesSearch =
        form.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        form.studentRollNo.toString().includes(searchTerm) ||
        form.staffName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDate = !dateFilter ||
        (form.dateOfMeeting && format(new Date(form.dateOfMeeting), 'yyyy-MM-dd') === dateFilter);

      const matchesStatus = statusFilter === 'all' || form.status === statusFilter;

      return matchesSearch && matchesDate && matchesStatus;
    });
  }, [mentorForms, searchTerm, dateFilter, statusFilter]);

  const generateAllSessionsPDF = async () => {
    const pdf = new jsPDF("l", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    let yPosition = margin;

    // College colors
    const COLORS = {
      primary: [0, 51, 102], // Dark blue
    };

    /* ---------------------------------------
       SIMPLE HEADER WITH LOGO
    ---------------------------------------- */
    const addHeader = async () => {
      try {
        // Add college logo using simpler approach
        const logoUrl = '/assets/college-logo.png';
        const img = new Image();
        img.src = logoUrl;

        await new Promise((resolve) => {
          img.onload = () => {
            pdf.addImage(img, 'PNG', margin, 10, 20, 20);
            resolve(true);
          };
          img.onerror = () => {
            console.log('Logo not available');
            resolve(false);
          };
        });
      } catch (error) {
        console.log('Logo not available, proceeding without it', error);
      }

      // College name
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(16);
      pdf.setTextColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
      pdf.text("BISHOP HEBER COLLEGE (AUTONOMOUS)", pageWidth / 2, 20, { align: "center" });

      // Subtitle
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      pdf.text("Tiruchirappalli – 620 017", pageWidth / 2, 27, { align: "center" });

      // Report title
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(14);
      pdf.setTextColor(0, 0, 0);
      pdf.text("MENTORING SESSIONS REPORT", pageWidth / 2, 37, { align: "center" });

      // Separator line
      pdf.setDrawColor(200, 200, 200);
      pdf.setLineWidth(0.5);
      pdf.line(margin, 42, pageWidth - margin, 42);

      yPosition = 50; // 20px below header
    };

    /* ---------------------------------------
       CLEAN FOOTER
    ---------------------------------------- */
    const addFooter = (page: number, total: number) => {
      pdf.setFont("helvetica", "italic");
      pdf.setFontSize(8);
      pdf.setTextColor(100, 100, 100);

      pdf.text(
        `Generated on ${format(new Date(), "dd/MM/yyyy HH:mm")} — Page ${page} of ${total}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: "center" }
      );
    };

    /* ---------------------------------------
       CLEAN SIGNATURE BLOCK
    ---------------------------------------- */
    const addSignatureFooter = () => {
      const y = pageHeight - 35;

      // Separator line
      pdf.setDrawColor(150, 150, 150);
      pdf.setLineWidth(0.3);
      pdf.line(margin, y - 8, pageWidth - margin, y - 8);

      // HOD Signature
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      pdf.text("Head of the Department", margin + 40, y);

      pdf.setDrawColor(0, 0, 0);
      pdf.setLineWidth(0.3);
      pdf.line(margin + 15, y + 6, margin + 105, y + 6);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(100, 100, 100);
      pdf.text("Signature with Seal", margin + 60, y + 12, { align: "center" });

      // Mentor Signature
      const xRight = pageWidth - margin - 105;

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      pdf.text("Mentor", xRight + 52, y);

      pdf.setDrawColor(0, 0, 0);
      pdf.line(xRight, y + 6, xRight + 105, y + 6);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(100, 100, 100);
      pdf.text("Signature", xRight + 52, y + 12, { align: "center" });
    };

    /* ---------------------------------------
       HANDLE PAGE BREAK
    ---------------------------------------- */
    const checkNewPage = (required: number) => {
      if (yPosition + required > pageHeight - 40) {
        addFooter(pdf.getNumberOfPages(), 0);
        pdf.addPage();
        yPosition = margin;
        addHeader();
        addTableHeaders();
        return true;
      }
      return false;
    };

    /* ---------------------------------------
       TABLE HEADERS
    ---------------------------------------- */
    const colWidths = [35, 20, 20, 45, 35, 35, 35, 27, 25];

    const headers = [
      "Student Name",
      "Roll No",
      "Meeting Date",
      "Matters Discussed",
      "Mentor Feedback",
      "Positive Traits",
      "Corrective Measures",
      "Status",
      "Next Meeting",
    ];

    const addTableHeaders = () => {
      checkNewPage(12);

      // Table header background
      pdf.setFillColor(240, 240, 240);
      pdf.rect(margin, yPosition - 2, pageWidth - 2 * margin, 10, 'F');

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.setTextColor(0, 0, 0);

      let x = margin;
      headers.forEach((h, i) => {
        const lines = pdf.splitTextToSize(h, colWidths[i] - 4);
        const textY = yPosition + (lines.length > 1 ? 3 : 5);
        pdf.text(lines, x + 3, textY);
        x += colWidths[i];
      });

      yPosition += 12;
    };

    /* ---------------------------------------
       FORMAT BULLET TEXT
    ---------------------------------------- */
    const formatMatters = (m: any) => {
      const points = [
        `• ${m.attendance}`,
        `• ${m.academicPerformance}`,
        `• ${m.arrears}`,
        `• ${m.personalGoals}`,
        `• ${m.professionalGoals}`,
        `• ${m.talents}`
      ];

      if (m.others || m.othersSpecify) {
        points.push(`• ${m.othersSpecify || m.others}`);
      }

      return points.join('\n');
    };

    /* ---------------------------------------
       TABLE ROWS
    ---------------------------------------- */
    const addTableRows = () => {
      filteredForms.forEach((form) => {
        const row = [
          form.studentName,
          form.studentRollNo.toString(),
          form.dateOfMeeting ? format(new Date(form.dateOfMeeting), "dd/MM/yy") : "N/A",
          formatMatters(form.mattersDiscussed),
          form.mentorFeedback || "No feedback",
          form.positiveTraits || "Not specified",
          form.correctiveMeasures || "Not specified",
          form.status.toUpperCase(),
          form.nextMeetingDate ? format(new Date(form.nextMeetingDate), "dd/MM/yy") : "N/A",
        ];

        // Calculate row height
        let maxLines = 1;
        const linesArray = row.map((val, i) => {
          const text = String(val || '');
          const lines = pdf.splitTextToSize(text, colWidths[i] - 6);
          maxLines = Math.max(maxLines, lines.length);
          return lines;
        });

        const rowHeight = Math.max(12, maxLines * 3.5 + 4);

        checkNewPage(rowHeight);

        // White background for all rows
        pdf.setFillColor(255, 255, 255);
        pdf.rect(margin, yPosition - 2, pageWidth - 2 * margin, rowHeight, 'F');

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(0, 0, 0);

        let x = margin;

        linesArray.forEach((lines, i) => {
          // Draw cell border
          pdf.setDrawColor(200, 200, 200);
          pdf.rect(x, yPosition - 2, colWidths[i], rowHeight, "S");

          // Add text
          lines.forEach((line: string, lineIndex: number) => {
            const textY = yPosition + (lineIndex * 3.5) + 3;
            pdf.text(line, x + 3, textY);
          });

          x += colWidths[i];
        });

        yPosition += rowHeight;
      });
    };

    /* ---------------------------------------
       GENERATE DOCUMENT
    ---------------------------------------- */
    await addHeader();
    addTableHeaders();
    addTableRows();

    // Add signatures only to the last page
    addSignatureFooter();

    // Add footers to all pages
    const totalPages = pdf.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      addFooter(i, totalPages);
    }

    pdf.save(`BHC_Mentoring_Report_${format(new Date(), "yyyy_MM_dd_HHmm")}.pdf`);
  };

  const viewFormDetails = (form: MentorForm) => {
    console.log('Viewing form details:', form);
  };

  // Mobile card view component
  const MobileSessionCard = ({ form }: { form: MentorForm }) => (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-gray-900">{form.studentName}</h3>
            <p className="text-sm text-muted-foreground">Roll No: {form.studentRollNo}</p>
            {form.studentEmail && (
              <p className="text-xs text-gray-600 truncate">{form.studentEmail}</p>
            )}
          </div>
          <Badge
            variant={
              form.status === 'completed' ? 'default' :
                form.status === 'scheduled' ? 'secondary' : 'destructive'
            }
            className="capitalize shrink-0"
          >
            {form.status || 'completed'}
          </Badge>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Mentor:</span>
            <span className="font-medium">{form.staffName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Meeting Date:</span>
            <span>{form.dateOfMeeting ? format(new Date(form.dateOfMeeting), 'dd/MM/yyyy') : 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Next Meeting:</span>
            <span>{form.nextMeetingDate ? format(new Date(form.nextMeetingDate), 'dd/MM/yyyy') : 'N/A'}</span>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t">
          <p className="text-sm text-gray-600 line-clamp-2">
            {form.mentorFeedback || 'No feedback provided'}
          </p>
        </div>

        <div className="mt-4 flex justify-end">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" onClick={() => viewFormDetails(form)}>
                <Eye className="h-4 w-4 mr-1" />
                View
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[90vh]">
              <SheetHeader className="text-left">
                <SheetTitle>Session Details</SheetTitle>
                <SheetDescription>
                  Mentoring session with {form.studentName}
                </SheetDescription>
              </SheetHeader>
              <div className="mt-6 space-y-6 overflow-y-auto pb-8">
                <SessionDetailsContent form={form} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </CardContent>
    </Card>
  );

  // Session details content component (reusable for both dialog and sheet)
  const SessionDetailsContent = ({ form }: { form: MentorForm }) => (
    <div className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader className="bg-gray-50">
          <CardTitle className="text-lg flex items-center gap-2">
            <User className="h-5 w-5" />
            Session Information
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Student Roll No</Label>
            <p className="text-sm">{form.studentRollNo}</p>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Student Name</Label>
            <p className="text-sm">{form.studentName}</p>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Mentor</Label>
            <p className="text-sm">{form.staffName} ({form.staffId})</p>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Meeting Date</Label>
            <p className="text-sm">{form.dateOfMeeting ? format(new Date(form.dateOfMeeting), 'PPP') : 'N/A'}</p>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Next Meeting</Label>
            <p className="text-sm">{form.nextMeetingDate ? format(new Date(form.nextMeetingDate), 'PPP') : 'N/A'}</p>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Status</Label>
            <Badge variant={form.status === 'completed' ? 'default' : 'secondary'}>
              {form.status || 'completed'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Matters Discussed */}
      <Card>
        <CardHeader className="bg-gray-50">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Matters Discussed
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Object.entries(form.mattersDiscussed).map(([key, value]) => (
              <div key={key} className="space-y-2">
                <p className="text-sm text-gray-600">{value || 'Not discussed'}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Mentor Assessment */}
      <Card>
        <CardHeader className="bg-gray-50">
          <CardTitle className="text-lg flex items-center gap-2">
            <Star className="h-5 w-5" />
            Mentor Assessment
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Overall Feedback</Label>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">{form.mentorFeedback || 'No feedback provided'}</p>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Positive Traits / Behavioral Observations</Label>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">{form.positiveTraits || 'Not specified'}</p>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Corrective Measures & Improvement Strategies</Label>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">{form.correctiveMeasures || 'Not specified'}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // Filters component
  const FiltersContent = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="search" className="text-sm font-medium">
          Search
        </Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="search"
            placeholder="Search students or mentors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="date-filter" className="text-sm font-medium">
          Meeting Date
        </Label>
        <Input
          id="date-filter"
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="status-filter" className="text-sm font-medium">
          Status
        </Label>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        variant="outline"
        onClick={() => {
          setSearchTerm('');
          setDateFilter('');
          setStatusFilter('all');
        }}
        className="w-full"
      >
        Clear Filters
      </Button>
    </div>
  );

  // Handle loading state - moved to the end to avoid conditional hooks
  if (sessionsLoading) {
    return (
      <div className="container mx-auto p-4 sm:p-6">
        <Card className="border bg-background shadow-sm">
          <CardContent className="p-8 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <div className="text-muted-foreground">Loading sessions...</div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container  sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Mentoring Sessions</h1>
          <p className="text-muted-foreground mt-1">
            Manage and review all mentoring session records
          </p>
        </div>

        {/* Mobile only - Filters button */}
        <div className="sm:hidden flex gap-2 w-full">
          <Sheet open={isFiltersOpen} onOpenChange={setIsFiltersOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="flex-1">
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[80vh]">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <div className="mt-6">
                <FiltersContent />
              </div>
            </SheetContent>
          </Sheet>

          {filteredForms.length > 0 && (
            <Button
              onClick={generateAllSessionsPDF}
              className="bg-gray-900 hover:bg-gray-800 text-white"
            >
              <Download className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Stats and Filters Card */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div className="space-y-1">
              <CardTitle className="text-xl font-semibold">Session Records</CardTitle>
              <CardDescription>
                {filteredForms.length} of {totalSessions} sessions displayed
              </CardDescription>
            </div>

            {/* Desktop filters */}
            <div className="hidden sm:flex flex-col lg:flex-row gap-3 w-full lg:w-auto">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Search */}
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search students or mentors..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>

                {/* Date Filter */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <Input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-full sm:w-40"
                  />
                </div>

                {/* Status Filter */}
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm('');
                    setDateFilter('');
                    setStatusFilter('all');
                  }}>
                  Clear
                </Button>
                {filteredForms.length > 0 && (
                  <Button
                    onClick={generateAllSessionsPDF}
                    className="bg-gray-900 hover:bg-gray-800 text-white"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export All
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {filteredForms.length === 0 ? (
            <div className="text-center py-16">
              <FileText className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
              <div className="text-muted-foreground text-lg">
                {mentorForms.length === 0
                  ? "No mentoring sessions have been recorded yet."
                  : "No sessions match your current search criteria."
                }
              </div>
              {mentorForms.length === 0 && (
                <p className="text-muted-foreground mt-2">
                  Mentoring sessions will appear here once submitted by mentors.
                </p>
              )}
            </div>
          ) : (
            <>
              {/* Mobile View - Cards */}
              <div className="sm:hidden space-y-4 p-4">
                {filteredForms.map((form: MentorForm, index: number) => (
                  <MobileSessionCard key={`${form.studentRollNo}-${form.submittedAt}-${index}`} form={form} />
                ))}
              </div>

              {/* Desktop View - Table */}
              <div className="hidden sm:block rounded-lg overflow-hidden border">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead className="font-semibold">Student</TableHead>
                      <TableHead className="font-semibold">Mentor</TableHead>
                      <TableHead className="font-semibold">Meeting Date</TableHead>
                      <TableHead className="font-semibold">Feedback</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold">Next Meeting</TableHead>
                      <TableHead className="font-semibold">Submitted</TableHead>
                      <TableHead className="font-semibold text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredForms.map((form: MentorForm, index: number) => (
                      <TableRow
                        key={`${form.studentRollNo}-${form.submittedAt}-${index}`}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-semibold text-gray-900">{form.studentName}</span>
                            <span className="text-sm text-muted-foreground">Roll No: {form.studentRollNo}</span>
                            {form.studentEmail && (
                              <span className="text-xs text-gray-600">{form.studentEmail}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{form.staffName}</span>
                            <span className="text-xs text-muted-foreground">{form.staffId}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-600" />
                            <span className="text-sm font-medium">
                              {form.dateOfMeeting ? format(new Date(form.dateOfMeeting), 'dd/MM/yyyy') : 'N/A'}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell className="max-w-xs">
                          <div className="line-clamp-2 text-sm text-gray-600">
                            {form.mentorFeedback || 'No feedback provided'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              form.status === 'completed' ? 'default' :
                                form.status === 'scheduled' ? 'secondary' : 'destructive'
                            }
                            className="capitalize"
                          >
                            {form.status || 'completed'}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-sm">
                          {form.nextMeetingDate ? format(new Date(form.nextMeetingDate), 'dd/MM/yyyy') : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-gray-600">
                            {format(new Date(form.submittedAt), 'dd/MM/yyyy')}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {format(new Date(form.submittedAt), 'HH:mm')}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => viewFormDetails(form)}
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  View
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Mentoring Session Details
                                  </DialogTitle>
                                  <DialogDescription>
                                    Complete details of the mentoring session conducted on {' '}
                                    {form.dateOfMeeting ? format(new Date(form.dateOfMeeting), 'MMMM dd, yyyy') : 'Unknown date'}
                                  </DialogDescription>
                                </DialogHeader>
                                <SessionDetailsContent form={form} />
                              </DialogContent>
                            </Dialog>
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
  );
};

export default MentorStudentSystem;
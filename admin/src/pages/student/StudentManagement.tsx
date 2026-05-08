/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Search, Mail, Phone, MapPin, Calendar, BookOpen, Users, Download, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Types based on the API response
interface FamilyMember {
    name: string;
    occupation: string;
    mobile_no: string | number | null;
    email: string;
    income: number;
}

interface Address {
    address_line1: string;
    address_line2: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
}

interface AcademicInfo {
    qualification: string;
    institution: string;
    board: string;
    year_of_passing: number | null;
    percentage: number;
    marksheet: string;
    schooling_type: string;
    study_medium: string;
    umis: string;
    emis: string;
    achievement: string[];
    schooling_address: {
        address_type: string;
        city: string;
        state: string;
        pincode: string;
        country: string;
    };
}

interface CurrentAcademic {
    section: string;
    part_one: string;
    part_five: string | null;
    umis: string;
    semesters: any[];
    extra_curricular: any[];
    department_code: string;
    department_name: string;
    program_code: string;
    program_name: string;
    program_type: string;
}

interface Student {
    _id: string;
    name: string;
    roll_no: number;
    application_no: number;
    college_id: string | null;
    stream: string;
    shift: string;
    admission_number: number;
    admission_date: string;
    batch: string;
    photo: string;
    personal_info: {
        dob: string;
        gender: string;
        blood_group: string;
        nationality: string;
        religion: string;
        community: string;
        caste: string;
        denom: string;
        denom_group: string;
        diocese: string;
        aadhar: string;
        passport_number: string;
        epic_voter_no: string;
        first_graduation: boolean;
        physically_challenged: boolean;
        disability_type: string;
        disability_percent: string;
        mother_tongue: string;
        family: {
            ex_service: boolean;
            ex_grade: string;
            father: FamilyMember;
            mother: FamilyMember;
            guardian: {
                name: string;
                relationship: string;
                mobile_no: number | null;
                email: string;
            };
        };
    };
    contact: {
        student_email: string;
        mobile_no: number;
        alternate_mobile_no: number | null;
        address: {
            communication: Address;
            permanent: Address;
        };
    };
    academic_info: AcademicInfo[];
    current_academic: CurrentAcademic;
    disciplinary: any[];
    remarks: string;
    change_date: string | null;
    registration_date: string;
    left_date: string | null;
    status: string;
    createdAt: string;
    updatedAt: string;
}

interface ExportOptions {
    personalInfo: boolean;
    contactInfo: boolean;
    familyInfo: boolean;
    academicHistory: boolean;
    currentAcademic: boolean;
    identification: boolean;
}

interface StudentManagementState {
    rollNumber: string;
    student: Student | null;
    loading: boolean;
    error: string | null;
    searchHistory: Student[];
    selectedStudent: Student | null;
    isDetailsDialogOpen: boolean;
    isExportDialogOpen: boolean;
    imageError: boolean;
    exportOptions: ExportOptions;
}

class StudentManagement extends React.Component<object, StudentManagementState> {
    private API_BASE_URL = 'http://117.232.64.75/api';
    private PHOTO_BASE_URL = 'http://117.232.64.75/photos/uploads';

    constructor(props: object) {
        super(props);

        this.state = {
            rollNumber: '',
            student: null,
            loading: false,
            error: null,
            searchHistory: [],
            selectedStudent: null,
            isDetailsDialogOpen: false,
            isExportDialogOpen: false,
            imageError: false,
            exportOptions: {
                personalInfo: true,
                contactInfo: true,
                familyInfo: true,
                academicHistory: true,
                currentAcademic: true,
                identification: true,
            },
        };

        this.handleRollNumberChange = this.handleRollNumberChange.bind(this);
        this.handleSearch = this.handleSearch.bind(this);
        this.handleKeyPress = this.handleKeyPress.bind(this);
        this.fetchStudentByRollNo = this.fetchStudentByRollNo.bind(this);
        this.clearError = this.clearError.bind(this);
        this.viewStudentDetails = this.viewStudentDetails.bind(this);
        this.closeDetailsDialog = this.closeDetailsDialog.bind(this);
        this.clearSearch = this.clearSearch.bind(this);
        this.exportStudentData = this.exportStudentData.bind(this);
        this.exportToPDF = this.exportToPDF.bind(this);
        this.handleImageError = this.handleImageError.bind(this);
        this.resetImageError = this.resetImageError.bind(this);
        this.openExportDialog = this.openExportDialog.bind(this);
        this.closeExportDialog = this.closeExportDialog.bind(this);
        this.handleExportOptionChange = this.handleExportOptionChange.bind(this);
        this.selectAllExportOptions = this.selectAllExportOptions.bind(this);
    }

    componentDidUpdate( prevState: StudentManagementState) {
        // Reset image error when student changes
        if (prevState.student !== this.state.student) {
            this.resetImageError();
        }
    }

    handleRollNumberChange(event: React.ChangeEvent<HTMLInputElement>) {
        // Allow only numbers
        const value = event.target.value.replace(/[^0-9]/g, '');
        this.setState({ rollNumber: value });
    }

    handleKeyPress(event: React.KeyboardEvent) {
        if (event.key === 'Enter') {
            this.handleSearch();
        }
    }

    async handleSearch() {
        const { rollNumber } = this.state;

        if (!rollNumber) {
            this.setState({ error: 'Please enter a roll number' });
            return;
        }

        await this.fetchStudentByRollNo(rollNumber);
    }

    async fetchStudentByRollNo(rollNo: string) {
        this.setState({ loading: true, error: null, imageError: false });

        try {
            const response = await fetch(`${this.API_BASE_URL}/students/${rollNo}`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (result.success && result.data) {
                const studentData = result.data as Student;
                this.setState(prevState => ({
                    student: studentData,
                    loading: false,
                    searchHistory: [studentData, ...prevState.searchHistory].slice(0, 5)
                }));
            } else {
                throw new Error('Student not found');
            }
        } catch (error: any) {
            this.setState({
                error: error.message || 'Failed to fetch student data',
                loading: false,
                student: null
            });
        }
    }

    viewStudentDetails(student: Student) {
        this.setState({
            selectedStudent: student,
            isDetailsDialogOpen: true
        });
    }

    closeDetailsDialog() {
        this.setState({
            isDetailsDialogOpen: false,
            selectedStudent: null
        });
    }

    openExportDialog() {
        this.setState({ isExportDialogOpen: true });
    }

    closeExportDialog() {
        this.setState({ isExportDialogOpen: false });
    }

    clearError() {
        this.setState({ error: null });
    }

    clearSearch() {
        this.setState({
            rollNumber: '',
            student: null,
            error: null,
            imageError: false
        });
    }

    exportStudentData(student: Student) {
        const dataStr = JSON.stringify(student, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
        const exportFileDefaultName = `student_${student.roll_no}_${student.name}.json`;

        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    }

    handleExportOptionChange(option: keyof ExportOptions) {
        this.setState(prevState => ({
            exportOptions: {
                ...prevState.exportOptions,
                [option]: !prevState.exportOptions[option]
            }
        }));
    }

    selectAllExportOptions(selectAll: boolean) {
        this.setState({
            exportOptions: {
                personalInfo: selectAll,
                contactInfo: selectAll,
                familyInfo: selectAll,
                academicHistory: selectAll,
                currentAcademic: selectAll,
                identification: selectAll,
            }
        });
    }

    async exportToPDF() {
        const { student, exportOptions } = this.state;
        if (!student) return;

        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 14;
        let yPos = 20;

        // ==================== TOP BANNER ====================
        // College Header with gradient-like effect
        doc.setFillColor(0, 32, 64); // Dark blue
        doc.rect(0, 0, pageWidth, 45, 'F');

        // Add a decorative gold line
        doc.setFillColor(255, 215, 0); // Gold color
        doc.rect(0, 42, pageWidth, 3, 'F');

        // College Name
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('BISHOP HEBER COLLEGE', pageWidth / 2, 20, { align: 'center' });

        // College Subtitle
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('(Autonomous)', pageWidth / 2, 30, { align: 'center' });

        // College Address
        doc.setFontSize(9);
        doc.text('Tiruchirappalli - 620 017, Tamil Nadu, India', pageWidth / 2, 38, { align: 'center' });

        // ==================== REPORT TITLE ====================
        yPos = 60;

        // Add a decorative element before title
        doc.setDrawColor(255, 215, 0);
        doc.setLineWidth(0.5);
        doc.line(margin, yPos - 5, pageWidth - margin, yPos - 5);

        // Main Report Title
        doc.setTextColor(0, 32, 64);
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('STUDENT INFORMATION REPORT', pageWidth / 2, yPos, { align: 'center' });

        yPos += 8;

        // Add a second decorative line
        doc.setDrawColor(255, 215, 0);
        doc.setLineWidth(0.5);
        doc.line(margin, yPos, pageWidth - margin, yPos);

        yPos += 12;

        // ==================== STUDENT PHOTO AND BASIC INFO ====================
        // Try to load and add student photo
        try {
            const imageUrl = this.getStudentImageUrl(student.roll_no);

            // Create an image element to load the photo
            const img = new Image();
            img.crossOrigin = "Anonymous";

            // Wait for image to load
            await new Promise((resolve, reject) => {
                img.onload = () => {
                    try {
                        // Convert image to data URL
                        const canvas = document.createElement('canvas');
                        canvas.width = img.width;
                        canvas.height = img.height;
                        const ctx = canvas.getContext('2d');
                        ctx?.drawImage(img, 0, 0);
                        const dataUrl = canvas.toDataURL('image/jpeg');

                        // Add image to PDF with a border
                        const imgWidth = 35;
                        const imgHeight = (img.height * imgWidth) / img.width;

                        // Add border
                        doc.setDrawColor(0, 32, 64);
                        doc.setLineWidth(0.5);
                        doc.roundedRect(margin - 1, yPos - 1, imgWidth + 2, imgHeight + 2, 3, 3, 'S');

                        // Add image
                        doc.addImage(dataUrl, 'JPEG', margin, yPos, imgWidth, imgHeight);

                        // Student basic info beside photo
                        doc.setTextColor(0, 0, 0);
                        doc.setFontSize(14);
                        doc.setFont('helvetica', 'bold');
                        doc.text(student.name, margin + imgWidth + 10, yPos + 8);

                        doc.setFontSize(10);
                        doc.setFont('helvetica', 'normal');
                        doc.setTextColor(60, 60, 60);
                        doc.text(`Roll Number: ${student.roll_no}`, margin + imgWidth + 10, yPos + 18);
                        doc.text(`Program: ${student.current_academic.program_name}`, margin + imgWidth + 10, yPos + 26);
                        doc.text(`Department: ${student.current_academic.department_name}`, margin + imgWidth + 10, yPos + 34);

                        // Adjust yPos for text after image
                        yPos += Math.max(imgHeight, 40) + 15;
                        resolve(null);
                    } catch (error) {
                        console.error('Error processing image:', error);
                        reject(error);
                    }
                };
                img.onerror = reject;
                img.src = imageUrl;
            });
        } catch (error) {
            console.error('Failed to load student photo:', error);
            // If photo fails to load, add a placeholder with border
            doc.setFillColor(245, 245, 245);
            doc.setDrawColor(0, 32, 64);
            doc.setLineWidth(0.5);
            doc.roundedRect(margin, yPos, 35, 40, 3, 3, 'FD');
            doc.setTextColor(100, 100, 100);
            doc.setFontSize(10);
            doc.text('No', margin + 12, yPos + 18);
            doc.text('Photo', margin + 10, yPos + 26);

            // Student basic info beside placeholder
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text(student.name, margin + 45, yPos + 12);

            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(60, 60, 60);
            doc.text(`Roll Number: ${student.roll_no}`, margin + 45, yPos + 22);
            doc.text(`Program: ${student.current_academic.program_name}`, margin + 45, yPos + 30);
            doc.text(`Department: ${student.current_academic.department_name}`, margin + 45, yPos + 38);

            yPos += 55;
        }

        // ==================== GENERATION INFO ====================
        // Add generation info in a subtle box
        doc.setFillColor(250, 250, 250);
        doc.setDrawColor(200, 200, 200);
        doc.roundedRect(margin, yPos - 5, pageWidth - (2 * margin), 12, 2, 2, 'FD');

        doc.setTextColor(80, 80, 80);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        const dateTime = new Date().toLocaleString('en-IN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        doc.text(`Report Generated: ${dateTime} | Student ID: ${student._id} | Status: ${student.status}`, margin + 5, yPos);

        yPos += 15;

        // ==================== PERSONAL INFORMATION ====================
        if (exportOptions.personalInfo) {
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
                // Add header on new page
                doc.setFillColor(0, 32, 64);
                doc.rect(0, 0, pageWidth, 15, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.text('BISHOP HEBER COLLEGE - Student Information Report (Continued)', pageWidth / 2, 10, { align: 'center' });
                yPos = 25;
            }

            // Section header with gold accent
            doc.setFillColor(0, 32, 64);
            doc.rect(margin, yPos - 4, 5, 12, 'F');
            doc.setFillColor(255, 215, 0);
            doc.rect(margin + 5, yPos - 4, 3, 12, 'F');

            doc.setTextColor(0, 32, 64);
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('PERSONAL INFORMATION', margin + 12, yPos);
            doc.setFont('helvetica', 'normal');
            yPos += 8;

            const personalData = [
                ['Date of Birth', this.formatDate(student.personal_info.dob)],
                ['Gender', student.personal_info.gender],
                ['Blood Group', student.personal_info.blood_group],
                ['Nationality', student.personal_info.nationality],
                ['Religion', student.personal_info.religion],
                ['Community', student.personal_info.community],
                ['Caste', student.personal_info.caste],
                ['Mother Tongue', student.personal_info.mother_tongue],
            ];

            autoTable(doc, {
                startY: yPos,
                head: [['Field', 'Value']],
                body: personalData,
                theme: 'grid',
                headStyles: {
                    fillColor: [0, 32, 64],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold',
                    fontSize: 10
                },
                alternateRowStyles: { fillColor: [245, 245, 245] },
                margin: { left: margin, right: margin },
                styles: { fontSize: 9, cellPadding: 3 },
            });

            yPos = (doc as any).lastAutoTable.finalY + 8;
        }

        // ==================== IDENTIFICATION INFORMATION ====================
        if (exportOptions.identification) {
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
                // Add header on new page
                doc.setFillColor(0, 32, 64);
                doc.rect(0, 0, pageWidth, 15, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.text('BISHOP HEBER COLLEGE - Student Information Report (Continued)', pageWidth / 2, 10, { align: 'center' });
                yPos = 25;
            }

            // Section header with gold accent
            doc.setFillColor(0, 32, 64);
            doc.rect(margin, yPos - 4, 5, 12, 'F');
            doc.setFillColor(255, 215, 0);
            doc.rect(margin + 5, yPos - 4, 3, 12, 'F');

            doc.setTextColor(0, 32, 64);
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('IDENTIFICATION INFORMATION', margin + 12, yPos);
            doc.setFont('helvetica', 'normal');
            yPos += 8;

            const identificationData = [
                ['Aadhar Number', student.personal_info.aadhar || 'N/A'],
                ['EPIC/Voter No', student.personal_info.epic_voter_no || 'N/A'],
                ['First Graduate', student.personal_info.first_graduation ? 'Yes' : 'No'],
                ['Physically Challenged', student.personal_info.physically_challenged ? 'Yes' : 'No'],
                ['Application No', student.application_no.toString()],
                ['Admission No', student.admission_number.toString()],
            ];

            autoTable(doc, {
                startY: yPos,
                head: [['Field', 'Value']],
                body: identificationData,
                theme: 'grid',
                headStyles: {
                    fillColor: [0, 32, 64],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold',
                    fontSize: 10
                },
                alternateRowStyles: { fillColor: [245, 245, 245] },
                margin: { left: margin, right: margin },
                styles: { fontSize: 9, cellPadding: 3 },
            });

            yPos = (doc as any).lastAutoTable.finalY + 8;
        }

        // ==================== CONTACT INFORMATION ====================
        if (exportOptions.contactInfo) {
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
                // Add header on new page
                doc.setFillColor(0, 32, 64);
                doc.rect(0, 0, pageWidth, 15, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.text('BISHOP HEBER COLLEGE - Student Information Report (Continued)', pageWidth / 2, 10, { align: 'center' });
                yPos = 25;
            }

            // Section header with gold accent
            doc.setFillColor(0, 32, 64);
            doc.rect(margin, yPos - 4, 5, 12, 'F');
            doc.setFillColor(255, 215, 0);
            doc.rect(margin + 5, yPos - 4, 3, 12, 'F');

            doc.setTextColor(0, 32, 64);
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('CONTACT INFORMATION', margin + 12, yPos);
            doc.setFont('helvetica', 'normal');
            yPos += 8;

            const contactData = [
                ['Email', student.contact.student_email],
                ['Mobile', student.contact.mobile_no.toString()],
                ['Alternate Mobile', student.contact.alternate_mobile_no?.toString() || 'N/A'],
            ];

            autoTable(doc, {
                startY: yPos,
                head: [['Field', 'Value']],
                body: contactData,
                theme: 'grid',
                headStyles: {
                    fillColor: [0, 32, 64],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold',
                    fontSize: 10
                },
                alternateRowStyles: { fillColor: [245, 245, 245] },
                margin: { left: margin, right: margin },
                styles: { fontSize: 9, cellPadding: 3 },
            });

            yPos = (doc as any).lastAutoTable.finalY + 8;

            // Addresses
            if (student.contact.address) {
                // Communication Address
                const commAddress = [
                    student.contact.address.communication.address_line1,
                    student.contact.address.communication.address_line2,
                    `${student.contact.address.communication.city} - ${student.contact.address.communication.pincode}`,
                    `${student.contact.address.communication.state}, ${student.contact.address.communication.country}`
                ].filter(Boolean).join(', ');

                // Permanent Address
                const permAddress = [
                    student.contact.address.permanent.address_line1,
                    student.contact.address.permanent.address_line2,
                    `${student.contact.address.permanent.city} - ${student.contact.address.permanent.pincode}`,
                    `${student.contact.address.permanent.state}, ${student.contact.address.permanent.country}`
                ].filter(Boolean).join(', ');

                const addressData = [
                    ['Communication Address', commAddress],
                    ['Permanent Address', permAddress],
                ];

                autoTable(doc, {
                    startY: yPos,
                    head: [['Type', 'Address']],
                    body: addressData,
                    theme: 'grid',
                    headStyles: {
                        fillColor: [0, 32, 64],
                        textColor: [255, 255, 255],
                        fontStyle: 'bold',
                        fontSize: 10
                    },
                    alternateRowStyles: { fillColor: [245, 245, 245] },
                    margin: { left: margin, right: margin },
                    styles: { fontSize: 9, cellPadding: 3 },
                    columnStyles: {
                        1: { cellWidth: 'auto' }
                    }
                });

                yPos = (doc as any).lastAutoTable.finalY + 8;
            }
        }

        // ==================== FAMILY INFORMATION ====================
        if (exportOptions.familyInfo) {
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
                // Add header on new page
                doc.setFillColor(0, 32, 64);
                doc.rect(0, 0, pageWidth, 15, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.text('BISHOP HEBER COLLEGE - Student Information Report (Continued)', pageWidth / 2, 10, { align: 'center' });
                yPos = 25;
            }

            // Section header with gold accent
            doc.setFillColor(0, 32, 64);
            doc.rect(margin, yPos - 4, 5, 12, 'F');
            doc.setFillColor(255, 215, 0);
            doc.rect(margin + 5, yPos - 4, 3, 12, 'F');

            doc.setTextColor(0, 32, 64);
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('FAMILY INFORMATION', margin + 12, yPos);
            doc.setFont('helvetica', 'normal');
            yPos += 8;

            // Father's Details
            const fatherData = [
                ['Father\'s Name', student.personal_info.family.father.name],
                ['Occupation', student.personal_info.family.father.occupation],
                ['Mobile', student.personal_info.family.father.mobile_no?.toString() || 'N/A'],
                ['Annual Income', `₹${student.personal_info.family.father.income.toLocaleString()}`],
            ];

            autoTable(doc, {
                startY: yPos,
                head: [['Father\'s Details', '']],
                body: fatherData.map(item => [item[0], item[1]]),
                theme: 'grid',
                headStyles: {
                    fillColor: [0, 32, 64],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold',
                    fontSize: 10
                },
                alternateRowStyles: { fillColor: [245, 245, 245] },
                margin: { left: margin, right: margin },
                styles: { fontSize: 9, cellPadding: 3 },
            });

            yPos = (doc as any).lastAutoTable.finalY + 4;

            // Mother's Details
            const motherData = [
                ['Mother\'s Name', student.personal_info.family.mother.name],
                ['Occupation', student.personal_info.family.mother.occupation],
                ['Mobile', student.personal_info.family.mother.mobile_no?.toString() || 'N/A'],
                ['Annual Income', `₹${student.personal_info.family.mother.income.toLocaleString()}`],
            ];

            autoTable(doc, {
                startY: yPos,
                head: [['Mother\'s Details', '']],
                body: motherData.map(item => [item[0], item[1]]),
                theme: 'grid',
                headStyles: {
                    fillColor: [0, 32, 64],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold',
                    fontSize: 10
                },
                alternateRowStyles: { fillColor: [245, 245, 245] },
                margin: { left: margin, right: margin },
                styles: { fontSize: 9, cellPadding: 3 },
            });

            yPos = (doc as any).lastAutoTable.finalY + 4;

            // Guardian if exists
            if (student.personal_info.family.guardian.name) {
                const guardianData = [
                    ['Guardian\'s Name', student.personal_info.family.guardian.name],
                    ['Relationship', student.personal_info.family.guardian.relationship],
                    ['Mobile', student.personal_info.family.guardian.mobile_no?.toString() || 'N/A'],
                ];

                autoTable(doc, {
                    startY: yPos,
                    head: [['Guardian\'s Details', '']],
                    body: guardianData.map(item => [item[0], item[1]]),
                    theme: 'grid',
                    headStyles: {
                        fillColor: [0, 32, 64],
                        textColor: [255, 255, 255],
                        fontStyle: 'bold',
                        fontSize: 10
                    },
                    alternateRowStyles: { fillColor: [245, 245, 245] },
                    margin: { left: margin, right: margin },
                    styles: { fontSize: 9, cellPadding: 3 },
                });

                yPos = (doc as any).lastAutoTable.finalY + 4;
            }

            // Ex-Service Information
            if (student.personal_info.family.ex_service) {
                doc.setFillColor(255, 215, 0);
                doc.setTextColor(0, 32, 64);
                doc.setFontSize(9);
                doc.setFont('helvetica', 'bold');
                doc.text(`Ex-Service Family: Yes (Grade: ${student.personal_info.family.ex_grade})`, margin, yPos + 2);
                yPos += 8;
            }
        }

        // ==================== CURRENT ACADEMIC INFORMATION ====================
        if (exportOptions.currentAcademic) {
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
                // Add header on new page
                doc.setFillColor(0, 32, 64);
                doc.rect(0, 0, pageWidth, 15, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.text('BISHOP HEBER COLLEGE - Student Information Report (Continued)', pageWidth / 2, 10, { align: 'center' });
                yPos = 25;
            }

            // Section header with gold accent
            doc.setFillColor(0, 32, 64);
            doc.rect(margin, yPos - 4, 5, 12, 'F');
            doc.setFillColor(255, 215, 0);
            doc.rect(margin + 5, yPos - 4, 3, 12, 'F');

            doc.setTextColor(0, 32, 64);
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('CURRENT ACADEMIC INFORMATION', margin + 12, yPos);
            doc.setFont('helvetica', 'normal');
            yPos += 8;

            const currentData = [
                ['Program', student.current_academic.program_name],
                ['Program Code', student.current_academic.program_code],
                ['Department', student.current_academic.department_name],
                ['Department Code', student.current_academic.department_code],
                ['Program Type', student.current_academic.program_type],
                ['Section', student.current_academic.section],
                ['Stream', student.stream],
                ['Shift', student.shift],
                ['Batch', student.batch],
                ['Status', student.status],
            ];

            autoTable(doc, {
                startY: yPos,
                head: [['Field', 'Value']],
                body: currentData,
                theme: 'grid',
                headStyles: {
                    fillColor: [0, 32, 64],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold',
                    fontSize: 10
                },
                alternateRowStyles: { fillColor: [245, 245, 245] },
                margin: { left: margin, right: margin },
                styles: { fontSize: 9, cellPadding: 3 },
            });

            yPos = (doc as any).lastAutoTable.finalY + 4;

            const datesData = [
                ['Admission Date', this.formatDate(student.admission_date)],
                ['Registration Date', this.formatDate(student.registration_date)],
            ];

            autoTable(doc, {
                startY: yPos,
                head: [['Date', 'Value']],
                body: datesData,
                theme: 'grid',
                headStyles: {
                    fillColor: [0, 32, 64],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold',
                    fontSize: 10
                },
                alternateRowStyles: { fillColor: [245, 245, 245] },
                margin: { left: margin, right: margin },
                styles: { fontSize: 9, cellPadding: 3 },
            });

            yPos = (doc as any).lastAutoTable.finalY + 8;
        }

        // ==================== ACADEMIC HISTORY ====================
        if (exportOptions.academicHistory && student.academic_info.length > 0) {
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
                // Add header on new page
                doc.setFillColor(0, 32, 64);
                doc.rect(0, 0, pageWidth, 15, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.text('BISHOP HEBER COLLEGE - Student Information Report (Continued)', pageWidth / 2, 10, { align: 'center' });
                yPos = 25;
            }

            // Section header with gold accent
            doc.setFillColor(0, 32, 64);
            doc.rect(margin, yPos - 4, 5, 12, 'F');
            doc.setFillColor(255, 215, 0);
            doc.rect(margin + 5, yPos - 4, 3, 12, 'F');

            doc.setTextColor(0, 32, 64);
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('ACADEMIC HISTORY', margin + 12, yPos);
            doc.setFont('helvetica', 'normal');
            yPos += 8;

            student.academic_info.forEach((academic, index) => {
                if (yPos > 250) {
                    doc.addPage();
                    yPos = 20;
                    // Add header on new page
                    doc.setFillColor(0, 32, 64);
                    doc.rect(0, 0, pageWidth, 15, 'F');
                    doc.setTextColor(255, 255, 255);
                    doc.setFontSize(10);
                    doc.setFont('helvetica', 'bold');
                    doc.text('BISHOP HEBER COLLEGE - Student Information Report (Continued)', pageWidth / 2, 10, { align: 'center' });
                    yPos = 25;
                }

                doc.setFillColor(240, 240, 240);
                doc.rect(margin, yPos - 3, pageWidth - (2 * margin), 8, 'F');
                doc.setTextColor(0, 32, 64);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.text(academic.qualification, margin + 2, yPos);
                doc.setFont('helvetica', 'normal');
                yPos += 6;

                const academicData = [
                    ['Institution', academic.institution],
                    ['Board/University', academic.board],
                    ['Year of Passing', academic.year_of_passing?.toString() || 'N/A'],
                    ['Percentage', `${academic.percentage}%`],
                    ['UMIS', academic.umis],
                ];

                autoTable(doc, {
                    startY: yPos,
                    body: academicData,
                    theme: 'grid',
                    alternateRowStyles: { fillColor: [245, 245, 245] },
                    margin: { left: margin + 5, right: margin },
                    styles: { fontSize: 9, cellPadding: 2 },
                });

                yPos = (doc as any).lastAutoTable.finalY + 4;

                if (academic.achievement && academic.achievement.length > 0) {
                    doc.setTextColor(0, 32, 64);
                    doc.setFont('helvetica', 'bold');
                    doc.text('Achievements:', margin + 5, yPos);
                    doc.setFont('helvetica', 'normal');
                    doc.setTextColor(60, 60, 60);
                    doc.text(academic.achievement.join(', '), margin + 30, yPos);
                    yPos += 6;
                }

                if (index < student.academic_info.length - 1) {
                    yPos += 4;
                }
            });
        }

        // ==================== FOOTER ====================
        // Add footer with page numbers and college seal line
        const totalPages = (doc as any).internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i);

            // Add a thin gold line at bottom
            doc.setDrawColor(255, 215, 0);
            doc.setLineWidth(0.5);
            doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);

            // College name and page number
            doc.setTextColor(100, 100, 100);
            doc.setFontSize(8);
            doc.setFont('helvetica', 'normal');
            doc.text('Bishop Heber College (Autonomous), Tiruchirappalli - 620 017', margin, pageHeight - 8);
            doc.text(
                `Page ${i} of ${totalPages}`,
                pageWidth - margin,
                pageHeight - 8,
                { align: 'right' }
            );
        }
        // Save the PDF
        doc.save(`BHC_Student_Report_${student.roll_no}_${student.name}.pdf`);
        this.closeExportDialog();
    }

    handleImageError() {
        this.setState({ imageError: true });
    }

    resetImageError() {
        this.setState({ imageError: false });
    }

    formatDate(dateString: string): string {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }

    getInitials(name: string): string {
        if (!name) return '?';
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    }

    getStudentImageUrl(rollNo: number): string {
        return `${this.PHOTO_BASE_URL}/${rollNo}`;
    }

    render() {
        const {
            rollNumber,
            student,
            loading,
            error,
            searchHistory,
            selectedStudent,
            isDetailsDialogOpen,
            isExportDialogOpen,
            imageError,
            exportOptions
        } = this.state;

        const allSelected = Object.values(exportOptions).every(Boolean);

        return (
            <div className="container mx-auto py-6 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Student Management</h1>
                        <p className="text-muted-foreground">
                            Search and view student details by roll number
                        </p>
                    </div>
                    {student && (
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={this.openExportDialog}>
                                <FileText className="mr-2 h-4 w-4" />
                                Export as PDF
                            </Button>
                            <Button variant="outline" onClick={this.clearSearch}>
                                <Search className="mr-2 h-4 w-4" />
                                New Search
                            </Button>
                        </div>
                    )}
                </div>

                {/* Error Alert */}
                {error && (
                    <Alert variant="destructive">
                        <div className="flex justify-between items-center">
                            <AlertDescription>{error}</AlertDescription>
                            <button
                                onClick={this.clearError}
                                className="ml-4 text-sm hover:underline"
                            >
                                Dismiss
                            </button>
                        </div>
                    </Alert>
                )}

                {/* Search Section */}
                {!student && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Search Student</CardTitle>
                            <CardDescription>
                                Enter the student's roll number to fetch their details
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex gap-4">
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Enter roll number (e.g., 255214109)"
                                        className="pl-9"
                                        value={rollNumber}
                                        onChange={this.handleRollNumberChange}
                                        onKeyPress={this.handleKeyPress}
                                        disabled={loading}
                                    />
                                </div>
                                <Button onClick={this.handleSearch} disabled={loading || !rollNumber}>
                                    {loading ? 'Searching...' : 'Search'}
                                </Button>
                            </div>

                            {/* Search History */}
                            {searchHistory.length > 0 && (
                                <div className="mt-6">
                                    <h3 className="text-sm font-medium mb-3">Recent Searches</h3>
                                    <div className="space-y-2">
                                        {searchHistory.map((item) => (
                                            <div
                                                key={item._id}
                                                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg cursor-pointer hover:bg-muted transition-colors"
                                                onClick={() => this.viewStudentDetails(item)}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarFallback>{this.getInitials(item.name)}</AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="font-medium">{item.name}</p>
                                                        <p className="text-sm text-muted-foreground">
                                                            Roll No: {item.roll_no} | {item.current_academic.program_name}
                                                        </p>
                                                    </div>
                                                </div>
                                                <Badge variant={item.status === 'Active' ? 'default' : 'secondary'}>
                                                    {item.status}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* Student Details */}
                {loading && (
                    <Card>
                        <CardContent className="pt-6">
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <Skeleton className="h-16 w-16 rounded-full" />
                                    <div className="space-y-2">
                                        <Skeleton className="h-6 w-48" />
                                        <Skeleton className="h-4 w-32" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <Skeleton className="h-20" />
                                    <Skeleton className="h-20" />
                                    <Skeleton className="h-20" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {student && !loading && (
                    <>
                        {/* Student Profile Header */}
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-20 w-20">
                                            {!imageError ? (
                                                <AvatarImage
                                                    src={this.getStudentImageUrl(student.roll_no)}
                                                    alt={student.name}
                                                    onError={this.handleImageError}
                                                />
                                            ) : null}
                                            <AvatarFallback className="text-lg">
                                                {this.getInitials(student.name)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h2 className="text-2xl font-bold">{student.name}</h2>
                                            <div className="flex flex-wrap gap-3 mt-1">
                                                <Badge variant="outline">Roll No: {student.roll_no}</Badge>
                                                <Badge variant="outline">Admission No: {student.admission_number}</Badge>
                                                <Badge variant={student.status === 'Active' ? 'default' : 'secondary'}>
                                                    {student.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            onClick={this.openExportDialog}
                                        >
                                            <FileText className="mr-2 h-4 w-4" />
                                            Export PDF
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => this.exportStudentData(student)}
                                        >
                                            <Download className="mr-2 h-4 w-4" />
                                            Export JSON
                                        </Button>
                                    </div>
                                </div>

                                {/* Quick Info Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                                        <BookOpen className="h-5 w-5 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Program</p>
                                            <p className="font-medium">{student.current_academic.program_name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                                        <Users className="h-5 w-5 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Department</p>
                                            <p className="font-medium">{student.current_academic.department_name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                                        <Calendar className="h-5 w-5 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Batch</p>
                                            <p className="font-medium">{student.batch}</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Detailed Information Tabs */}
                        <Tabs defaultValue="personal" className="space-y-4">
                            <TabsList className="grid grid-cols-2 md:grid-cols-5 gap-2">
                                <TabsTrigger value="personal">Personal</TabsTrigger>
                                <TabsTrigger value="contact">Contact</TabsTrigger>
                                <TabsTrigger value="family">Family</TabsTrigger>
                                <TabsTrigger value="academic">Academic</TabsTrigger>
                                <TabsTrigger value="current">Current</TabsTrigger>
                            </TabsList>

                            {/* Personal Information Tab */}
                            <TabsContent value="personal">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Personal Information</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div>
                                                <p className="text-sm text-muted-foreground">Date of Birth</p>
                                                <p className="font-medium">{this.formatDate(student.personal_info.dob)}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Gender</p>
                                                <p className="font-medium">{student.personal_info.gender}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Blood Group</p>
                                                <p className="font-medium">{student.personal_info.blood_group}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Nationality</p>
                                                <p className="font-medium">{student.personal_info.nationality}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Religion</p>
                                                <p className="font-medium">{student.personal_info.religion}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Community</p>
                                                <p className="font-medium">{student.personal_info.community}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Caste</p>
                                                <p className="font-medium">{student.personal_info.caste}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Mother Tongue</p>
                                                <p className="font-medium">{student.personal_info.mother_tongue}</p>
                                            </div>
                                        </div>

                                        <Separator className="my-4" />

                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div>
                                                <p className="text-sm text-muted-foreground">Aadhar Number</p>
                                                <p className="font-medium">{student.personal_info.aadhar}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">EPIC/Voter No</p>
                                                <p className="font-medium">{student.personal_info.epic_voter_no || 'N/A'}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">First Graduate</p>
                                                <p className="font-medium">{student.personal_info.first_graduation ? 'Yes' : 'No'}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Physically Challenged</p>
                                                <p className="font-medium">{student.personal_info.physically_challenged ? 'Yes' : 'No'}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* Contact Information Tab */}
                            <TabsContent value="contact">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Contact Information</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-6">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="flex items-center gap-2">
                                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                                    <div>
                                                        <p className="text-sm text-muted-foreground">Email</p>
                                                        <p className="font-medium">{student.contact.student_email}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Phone className="h-4 w-4 text-muted-foreground" />
                                                    <div>
                                                        <p className="text-sm text-muted-foreground">Mobile</p>
                                                        <p className="font-medium">{student.contact.mobile_no}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <h3 className="font-medium mb-2 flex items-center gap-2">
                                                    <MapPin className="h-4 w-4" />
                                                    Communication Address
                                                </h3>
                                                <p className="text-sm">
                                                    {student.contact.address.communication.address_line1}
                                                    {student.contact.address.communication.address_line2 && `, ${student.contact.address.communication.address_line2}`}
                                                    <br />
                                                    {student.contact.address.communication.city} - {student.contact.address.communication.pincode}
                                                    <br />
                                                    {student.contact.address.communication.state}, {student.contact.address.communication.country}
                                                </p>
                                            </div>

                                            <div>
                                                <h3 className="font-medium mb-2 flex items-center gap-2">
                                                    <MapPin className="h-4 w-4" />
                                                    Permanent Address
                                                </h3>
                                                <p className="text-sm">
                                                    {student.contact.address.permanent.address_line1}
                                                    {student.contact.address.permanent.address_line2 && `, ${student.contact.address.permanent.address_line2}`}
                                                    <br />
                                                    {student.contact.address.permanent.city} - {student.contact.address.permanent.pincode}
                                                    <br />
                                                    {student.contact.address.permanent.state}, {student.contact.address.permanent.country}
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* Family Information Tab */}
                            <TabsContent value="family">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Family Information</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-6">
                                            {/* Father's Details */}
                                            <div>
                                                <h3 className="font-medium mb-3">Father's Details</h3>
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                    <div>
                                                        <p className="text-sm text-muted-foreground">Name</p>
                                                        <p className="font-medium">{student.personal_info.family.father.name}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-muted-foreground">Occupation</p>
                                                        <p className="font-medium">{student.personal_info.family.father.occupation}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-muted-foreground">Mobile</p>
                                                        <p className="font-medium">{student.personal_info.family.father.mobile_no}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-muted-foreground">Annual Income</p>
                                                        <p className="font-medium">₹{student.personal_info.family.father.income.toLocaleString()}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <Separator />

                                            {/* Mother's Details */}
                                            <div>
                                                <h3 className="font-medium mb-3">Mother's Details</h3>
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                    <div>
                                                        <p className="text-sm text-muted-foreground">Name</p>
                                                        <p className="font-medium">{student.personal_info.family.mother.name}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-muted-foreground">Occupation</p>
                                                        <p className="font-medium">{student.personal_info.family.mother.occupation}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-muted-foreground">Mobile</p>
                                                        <p className="font-medium">{student.personal_info.family.mother.mobile_no}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-muted-foreground">Annual Income</p>
                                                        <p className="font-medium">₹{student.personal_info.family.mother.income.toLocaleString()}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Guardian if exists */}
                                            {student.personal_info.family.guardian.name && (
                                                <>
                                                    <Separator />
                                                    <div>
                                                        <h3 className="font-medium mb-3">Guardian Details</h3>
                                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                                            <div>
                                                                <p className="text-sm text-muted-foreground">Name</p>
                                                                <p className="font-medium">{student.personal_info.family.guardian.name}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm text-muted-foreground">Relationship</p>
                                                                <p className="font-medium">{student.personal_info.family.guardian.relationship}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm text-muted-foreground">Mobile</p>
                                                                <p className="font-medium">{student.personal_info.family.guardian.mobile_no || 'N/A'}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            )}

                                            {/* Ex-Service Information */}
                                            {student.personal_info.family.ex_service && (
                                                <div className="mt-4">
                                                    <Badge variant="secondary">Ex-Service Family</Badge>
                                                    <p className="text-sm mt-1">Grade: {student.personal_info.family.ex_grade}</p>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* Academic Information Tab */}
                            <TabsContent value="academic">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Academic History</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-6">
                                            {student.academic_info.map((academic, index) => (
                                                <div key={index} className="border rounded-lg p-4">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <h3 className="font-medium">{academic.qualification}</h3>
                                                        <Badge variant="outline">{academic.percentage}%</Badge>
                                                    </div>
                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                        <div>
                                                            <p className="text-sm text-muted-foreground">Institution</p>
                                                            <p className="font-medium text-sm">{academic.institution}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-muted-foreground">Board/University</p>
                                                            <p className="font-medium text-sm">{academic.board}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-muted-foreground">Year of Passing</p>
                                                            <p className="font-medium text-sm">{academic.year_of_passing || 'N/A'}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-muted-foreground">UMIS</p>
                                                            <p className="font-medium text-sm">{academic.umis}</p>
                                                        </div>
                                                    </div>

                                                    {academic.achievement && academic.achievement.length > 0 && (
                                                        <div className="mt-3">
                                                            <p className="text-sm text-muted-foreground">Achievements</p>
                                                            <div className="flex gap-2 mt-1">
                                                                {academic.achievement.map((ach, i) => (
                                                                    <Badge key={i} variant="secondary">{ach}</Badge>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* Current Academic Tab */}
                            <TabsContent value="current">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Current Academic Details</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                            <div>
                                                <p className="text-sm text-muted-foreground">Program</p>
                                                <p className="font-medium">{student.current_academic.program_name}</p>
                                                <p className="text-xs text-muted-foreground">Code: {student.current_academic.program_code}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Department</p>
                                                <p className="font-medium">{student.current_academic.department_name}</p>
                                                <p className="text-xs text-muted-foreground">Code: {student.current_academic.department_code}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Section</p>
                                                <p className="font-medium">{student.current_academic.section}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Program Type</p>
                                                <p className="font-medium">{student.current_academic.program_type}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Stream</p>
                                                <p className="font-medium">{student.stream}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Shift</p>
                                                <p className="font-medium">{student.shift}</p>
                                            </div>
                                        </div>

                                        <Separator className="my-4" />

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-sm text-muted-foreground">Admission Date</p>
                                                <p className="font-medium">{this.formatDate(student.admission_date)}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Registration Date</p>
                                                <p className="font-medium">{this.formatDate(student.registration_date)}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Application No</p>
                                                <p className="font-medium">{student.application_no}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Batch</p>
                                                <p className="font-medium">{student.batch}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </>
                )}

                {/* Student Details Dialog */}
                <Dialog open={isDetailsDialogOpen} onOpenChange={this.closeDetailsDialog}>
                    <DialogContent className="max-w-4xl max-h-[90vh]">
                        <DialogHeader>
                            <DialogTitle>Student Details</DialogTitle>
                            <DialogDescription>
                                Complete information for the selected student
                            </DialogDescription>
                        </DialogHeader>
                        <ScrollArea className="h-full max-h-[calc(90vh-120px)] pr-4">
                            {selectedStudent && (
                                <div className="space-y-6">
                                    {/* Quick Info */}
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-16 w-16">
                                            <AvatarFallback>{this.getInitials(selectedStudent.name)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h3 className="text-lg font-bold">{selectedStudent.name}</h3>
                                            <p className="text-sm text-muted-foreground">
                                                Roll No: {selectedStudent.roll_no} | {selectedStudent.current_academic.program_name}
                                            </p>
                                        </div>
                                    </div>

                                    <Separator />

                                    {/* Personal Info */}
                                    <div>
                                        <h4 className="font-medium mb-2">Personal Information</h4>
                                        <div className="grid grid-cols-2 gap-3 text-sm">
                                            <div>
                                                <span className="text-muted-foreground">Date of Birth:</span>
                                                <span className="ml-2 font-medium">{this.formatDate(selectedStudent.personal_info.dob)}</span>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">Gender:</span>
                                                <span className="ml-2 font-medium">{selectedStudent.personal_info.gender}</span>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">Blood Group:</span>
                                                <span className="ml-2 font-medium">{selectedStudent.personal_info.blood_group}</span>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">Aadhar:</span>
                                                <span className="ml-2 font-medium">{selectedStudent.personal_info.aadhar}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <Separator />

                                    {/* Contact Info */}
                                    <div>
                                        <h4 className="font-medium mb-2">Contact Information</h4>
                                        <div className="space-y-2 text-sm">
                                            <div>
                                                <span className="text-muted-foreground">Email:</span>
                                                <span className="ml-2 font-medium">{selectedStudent.contact.student_email}</span>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">Mobile:</span>
                                                <span className="ml-2 font-medium">{selectedStudent.contact.mobile_no}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <Separator />

                                    {/* Current Academic */}
                                    <div>
                                        <h4 className="font-medium mb-2">Current Academic</h4>
                                        <div className="grid grid-cols-2 gap-3 text-sm">
                                            <div>
                                                <span className="text-muted-foreground">Program:</span>
                                                <span className="ml-2 font-medium">{selectedStudent.current_academic.program_name}</span>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">Department:</span>
                                                <span className="ml-2 font-medium">{selectedStudent.current_academic.department_name}</span>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">Batch:</span>
                                                <span className="ml-2 font-medium">{selectedStudent.batch}</span>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">Status:</span>
                                                <span className="ml-2">
                                                    <Badge variant={selectedStudent.status === 'Active' ? 'default' : 'secondary'}>
                                                        {selectedStudent.status}
                                                    </Badge>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </ScrollArea>
                    </DialogContent>
                </Dialog>

                {/* Export Options Dialog */}
                <Dialog open={isExportDialogOpen} onOpenChange={this.closeExportDialog}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Export to PDF</DialogTitle>
                            <DialogDescription>
                                Select the sections you want to include in the PDF report.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4 py-4">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="select-all"
                                    checked={allSelected}
                                    onCheckedChange={(checked) => this.selectAllExportOptions(checked === true)}
                                />
                                <Label htmlFor="select-all" className="font-medium">Select All</Label>
                            </div>

                            <Separator />

                            <div className="space-y-3">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="personal-info"
                                        checked={exportOptions.personalInfo}
                                        onCheckedChange={() => this.handleExportOptionChange('personalInfo')}
                                    />
                                    <Label htmlFor="personal-info">Personal Information</Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="identification"
                                        checked={exportOptions.identification}
                                        onCheckedChange={() => this.handleExportOptionChange('identification')}
                                    />
                                    <Label htmlFor="identification">Identification Information</Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="contact-info"
                                        checked={exportOptions.contactInfo}
                                        onCheckedChange={() => this.handleExportOptionChange('contactInfo')}
                                    />
                                    <Label htmlFor="contact-info">Contact Information</Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="family-info"
                                        checked={exportOptions.familyInfo}
                                        onCheckedChange={() => this.handleExportOptionChange('familyInfo')}
                                    />
                                    <Label htmlFor="family-info">Family Information</Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="current-academic"
                                        checked={exportOptions.currentAcademic}
                                        onCheckedChange={() => this.handleExportOptionChange('currentAcademic')}
                                    />
                                    <Label htmlFor="current-academic">Current Academic</Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="academic-history"
                                        checked={exportOptions.academicHistory}
                                        onCheckedChange={() => this.handleExportOptionChange('academicHistory')}
                                    />
                                    <Label htmlFor="academic-history">Academic History</Label>
                                </div>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button variant="outline" onClick={this.closeExportDialog}>
                                Cancel
                            </Button>
                            <Button onClick={this.exportToPDF}>
                                Generate PDF
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        );
    }
}

export default StudentManagement;
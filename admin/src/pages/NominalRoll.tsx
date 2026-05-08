/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStudents, type Student } from '../features/department/nominalSlice';
import type { RootState } from '@/lib/store';

// PDF related imports
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Declare module for image
declare module 'jspdf' {
    interface jsPDF {
        autoTable: (options: any) => jsPDF;
    }
}

// Virtual scroll constants
const BATCH_SIZE = 50;
const BUFFER_SIZE = 20;
const ROW_HEIGHT = 60; // Approximate height of a table row in pixels

const NominalRoll: React.FC = () => {
    const dispatch = useDispatch();

    const { students, loading, error } = useSelector(
        (state: RootState) => state.nominalroll
    );

    const [selectedProgram, setSelectedProgram] = useState<string>('');
    const [selectedYear, setSelectedYear] = useState<string>('');
    const [selectedSection, setSelectedSection] = useState<string>('');
    
    // Virtual scroll states
    const [visibleRange, setVisibleRange] = useState({ start: 0, end: BATCH_SIZE });
    const [containerRef, setContainerRef] = useState<HTMLDivElement | null>(null);

    useEffect(() => {
        dispatch(fetchStudents() as any);
    }, [dispatch]);

    // Calculate student's current year based on batch
    const getStudentYear = useCallback((student: Student): string => {
        if (!student.batch) return 'Unknown';

        const batchYear = parseInt(student.batch.split('-')[0]);
        const currentYear = new Date().getFullYear();
        const yearDifference = currentYear - batchYear;

        if (yearDifference === 0) return '1st Year';
        if (yearDifference === 1) return '2nd Year';
        if (yearDifference === 2) return '3rd Year';
        if (yearDifference === 3) return '4th Year';
        if (yearDifference === 4) return '5th Year';

        return `${yearDifference + 1}th Year`;
    }, []);

    // Memoized filtered students
    const filteredStudents = useMemo(() => {
        let filtered = [...students];

        if (selectedProgram) {
            filtered = filtered.filter((student: Student) =>
                student.current_academic.degree_name === selectedProgram
            );
        }

        if (selectedYear) {
            filtered = filtered.filter((student: Student) =>
                getStudentYear(student) === selectedYear
            );
        }

        if (selectedSection) {
            filtered = filtered.filter((student: Student) =>
                student.current_academic.section === selectedSection
            );
        }

        // Sort by program_name, year, and section
        return [...filtered].sort((a: Student, b: Student) => {
            const programCompare = a.current_academic.degree_name.localeCompare(b.current_academic.degree_name);
            if (programCompare !== 0) return programCompare;

            const yearA = getStudentYear(a);
            const yearB = getStudentYear(b);
            const yearCompare = yearA.localeCompare(yearB);
            if (yearCompare !== 0) return yearCompare;

            return a.current_academic.section.localeCompare(b.current_academic.section);
        });
    }, [selectedProgram, selectedYear, selectedSection, students, getStudentYear]);

    // Memoized visible students for virtual scrolling
    const visibleStudents = useMemo(() => {
        const start = Math.max(0, visibleRange.start - BUFFER_SIZE);
        const end = Math.min(filteredStudents.length, visibleRange.end + BUFFER_SIZE);
        return filteredStudents.slice(start, end);
    }, [filteredStudents, visibleRange]);

    // Scroll handler for virtual scrolling
    const handleScroll = useCallback(() => {
        if (!containerRef) return;

        const scrollTop = containerRef.scrollTop;
        const startIndex = Math.floor(scrollTop / ROW_HEIGHT);
        const endIndex = Math.min(
            filteredStudents.length,
            startIndex + Math.ceil(containerRef.clientHeight / ROW_HEIGHT) + BUFFER_SIZE
        );

        setVisibleRange({
            start: Math.max(0, startIndex - BUFFER_SIZE),
            end: endIndex + BUFFER_SIZE
        });
    }, [containerRef, filteredStudents.length]);

    // Set up scroll listener
    useEffect(() => {
        if (!containerRef) return;

        containerRef.addEventListener('scroll', handleScroll);
        // Initial calculation
        handleScroll();

        return () => {
            containerRef.removeEventListener('scroll', handleScroll);
        };
    }, [containerRef, handleScroll]);

    // Get unique programs, years, and sections for filters
    const { uniquePrograms, uniqueYears, uniqueSections } = useMemo(() => {
        const programs = Array.from(
            new Set(students.map((student: Student) => student.current_academic.degree_name))
        ).filter(Boolean);

        const years = [...new Set(students.map((student: Student) => getStudentYear(student)))]
            .filter(Boolean)
            .sort();

        const sections = [...new Set(students.map((student: Student) => student.current_academic.section))]
            .filter(Boolean)
            .sort((a: string, b: string) => a.localeCompare(b));

        return { uniquePrograms: programs, uniqueYears: years, uniqueSections: sections };
    }, [students, getStudentYear]);

    // Function to export data to PDF
    const exportToPDF = async () => {
        const doc = new jsPDF();

        try {
            const logoUrl = '/assets/College_logo.png';
            const logoResponse = await fetch(logoUrl);
            const logoBlob = await logoResponse.blob();
            const logoDataUrl = await new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(logoBlob);
            });

            doc.addImage(logoDataUrl, 'PNG', 14, 10, 20, 20);
            doc.setFontSize(16);
            doc.setFont('helvetica', 'bold');
            doc.text('Bishop Heber College (Autonomous)', 105, 20, { align: 'center' });

            const title = `Student Nominal Roll${selectedProgram ? ` - ${selectedProgram}` : ''}`;
            doc.setFontSize(14);
            doc.text(title, 105, 30, { align: 'center' });

            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            const date = new Date().toLocaleDateString();
            doc.text(`Generated on: ${date}`, 180, 15, { align: 'right' });
            doc.text(`Total Students: ${filteredStudents.length}`, 180, 22, { align: 'right' });

            const tableData = filteredStudents.map((student) => [
                student.roll_no,
                student.name,
                student.current_academic.degree_name || 'N/A',
                getStudentYear(student),
                student.current_academic.section,
                student.contact.mobile_no,
                student.status
            ]);

            const headers = [
                'Roll No',
                'Name',
                'Department',
                'Year',
                'Section',
                'Mobile',
                'Status'
            ];

            autoTable(doc, {
                head: [headers],
                body: tableData,
                startY: 45,
                styles: {
                    fontSize: 8,
                    cellPadding: 2
                },
                headStyles: {
                    fillColor: [66, 135, 245],
                    textColor: 255,
                    fontStyle: 'bold',
                    fontSize: 9
                },
                alternateRowStyles: {
                    fillColor: [240, 240, 240]
                },
                columnStyles: {
                    0: { cellWidth: 18 },
                    1: { cellWidth: 32 },
                    2: { cellWidth: 38 },
                    3: { cellWidth: 18 },
                    4: { cellWidth: 15 },
                    5: { cellWidth: 23 },
                    6: { cellWidth: 15 }
                },
                margin: { top: 45 }
            });

            const programSuffix = selectedProgram ? `_${selectedProgram.replace(/\s+/g, '_')}` : '';
            const fileName = `Student_Nominal_Roll${programSuffix}_${new Date().toISOString().split('T')[0]}.pdf`;

            doc.save(fileName);

        } catch (error) {
            console.error('Error generating PDF:', error);
            generateFallbackPDF(doc);
        }
    };

    // Fallback PDF generation without logo
    const generateFallbackPDF = (doc: jsPDF) => {
        const title = `Bishop Heber College (Autonomous)\nStudent Nominal Roll${selectedProgram ? ` - ${selectedProgram}` : ''}`;
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        const titleLines = doc.splitTextToSize(title, 180);
        doc.text(titleLines, 105, 20, { align: 'center' });

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        const date = new Date().toLocaleDateString();
        doc.text(`Generated on: ${date} | Total Students: ${filteredStudents.length}`, 14, 35);

        const tableData = filteredStudents.map((student) => [
            student.roll_no,
            student.name,
            student.current_academic.degree_name || 'N/A',
            getStudentYear(student),
            student.current_academic.section,
            student.contact.mobile_no,
            student.status
        ]);

        const headers = [
            'Roll No',
            'Name',
            'Department',
            'Year',
            'Section',
            'Mobile',
            'Status'
        ];

        autoTable(doc, {
            head: [headers],
            body: tableData,
            startY: 40,
            styles: { fontSize: 8 },
            headStyles: {
                fillColor: [66, 135, 245],
                textColor: 255,
                fontStyle: 'bold'
            },
            alternateRowStyles: {
                fillColor: [240, 240, 240]
            },
            columnStyles: {
                0: { cellWidth: 20 },
                1: { cellWidth: 35 },
                2: { cellWidth: 40 },
                3: { cellWidth: 20 },
                4: { cellWidth: 15 },
                5: { cellWidth: 25 },
                6: { cellWidth: 15 }
            }
        });

        const programSuffix = selectedProgram ? `_${selectedProgram.replace(/\s+/g, '_')}` : '';
        const fileName = `Student_Nominal_Roll${programSuffix}_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
    };

    const clearAllFilters = () => {
        setSelectedProgram('');
        setSelectedYear('');
        setSelectedSection('');
        setVisibleRange({ start: 0, end: BATCH_SIZE });
    };

    // Calculate padding for virtual scrolling
    const topPadding = visibleRange.start * ROW_HEIGHT;
    const bottomPadding = Math.max(0, (filteredStudents.length - visibleRange.end) * ROW_HEIGHT);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-lg">Loading students...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                Error: {error}
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Student Nominal Roll</h1>

            {/* Filters and Export Button */}
            <div className="bg-white p-4 rounded-lg shadow-md mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Filter by Program
                        </label>
                        <select
                            value={selectedProgram}
                            onChange={(e) => setSelectedProgram(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Programs</option>
                            {[...uniquePrograms]
                                .sort((a: string, b: string) => a.localeCompare(b))
                                .map((program: string) => (
                                    <option key={program} value={program}>
                                        {program}
                                    </option>
                                ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Filter by Year
                        </label>
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Years</option>
                            {uniqueYears.map((year: string) => (
                                <option key={year} value={year}>
                                    {year}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Filter by Section
                        </label>
                        <select
                            value={selectedSection}
                            onChange={(e) => setSelectedSection(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Sections</option>
                            {uniqueSections.map((section: string) => (
                                <option key={section} value={section}>
                                    {section}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-end space-x-2">
                        <button
                            onClick={clearAllFilters}
                            className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
                        >
                            Clear All
                        </button>
                        <button
                            onClick={exportToPDF}
                            disabled={filteredStudents.length === 0}
                            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:bg-red-400 disabled:cursor-not-allowed"
                        >
                            Download PDF
                        </button>
                    </div>
                </div>
            </div>

            {/* Students Table with Virtual Scroll */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div 
                    ref={setContainerRef}
                    className="overflow-x-auto relative"
                    style={{ height: '600px', overflowY: 'auto' }}
                >
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0 z-10">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Roll No
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Department
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Year
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Section
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Mobile
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Top padding for virtual scroll */}
                            {topPadding > 0 && (
                                <tr>
                                    <td colSpan={7} style={{ height: `${topPadding}px` }} />
                                </tr>
                            )}

                            {visibleStudents.length > 0 ? (
                                visibleStudents.map((student: Student) => (
                                    <tr key={student._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {student.roll_no}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {student.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {student.current_academic.degree_name || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {getStudentYear(student)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {student.current_academic.section}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {student.contact.mobile_no}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${student.status === 'Active'
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                                    }`}
                                            >
                                                {student.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">
                                        No students found
                                    </td>
                                </tr>
                            )}

                            {/* Bottom padding for virtual scroll */}
                            {bottomPadding > 0 && (
                                <tr>
                                    <td colSpan={7} style={{ height: `${bottomPadding}px` }} />
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Summary */}
                <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                        <div className="text-sm text-gray-600">
                            Showing {Math.min(visibleStudents.length, filteredStudents.length)} of {filteredStudents.length} students
                            {filteredStudents.length > visibleStudents.length && ' (virtual scroll active)'}
                        </div>
                        {filteredStudents.length > 0 && (
                            <button
                                onClick={exportToPDF}
                                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                            >
                                Download PDF
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NominalRoll;
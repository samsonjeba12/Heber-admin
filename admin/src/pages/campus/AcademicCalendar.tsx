/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
    fetchAcademicCalendars,
    createAcademicCalendar,
    selectAcademicCalendar,
    updateSemesterDates,
    deleteAcademicCalendar
} from '@/features/events/calendarSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Calendar,
    Plus,
    Edit,
    Check,
    X,
    Trash2, 
    School,
    Clock,
    AlertCircle,
    Search,
    Filter, 
    BookOpen,
    GraduationCap
} from 'lucide-react';
import { toast } from 'sonner';
import type { SemesterDates } from '@/types/calendar.types';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import CalendarView from '../../components/calanders/CalendarView';

const AcademicCalendarSelector: React.FC = () => {
    const dispatch = useAppDispatch();
    const { academicCalendars, loading, error, selectedAcademicCalendar, selectedSemester } = useAppSelector((state) => state.calendar);


    
    const [newAcademicYear, setNewAcademicYear] = useState('');
    const [editingDates, setEditingDates] = useState<{ [key: string]: boolean }>({}); 
    const [semesterDates, setSemesterDates] = useState<{ [key: string]: { sem_odd: SemesterDates; sem_even: SemesterDates } }>({});
    const [deleteDialogOpen, setDeleteDialogOpen] = useState<{ [key: string]: boolean }>({});
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [selectedSemesterLoading, setSelectedSemesterLoading] = useState<{ [key: string]: 'sem_odd' | 'sem_even' | null }>({});

    useEffect(() => {
        dispatch(fetchAcademicCalendars());
    }, [dispatch]);

    useEffect(() => {
        if (error) {
            toast.error(error);
        }
    }, [error]);

    const handleCreateCalendar = async (year?: string) => {
        const yearToUse = year || newAcademicYear;
        const trimmedYear = yearToUse.trim();
        const currentYear = new Date().getFullYear();
        const currentAcademicYear = `${currentYear}-${currentYear + 1}`;
        const nextAcademicYear = `${currentYear + 1}-${currentYear + 2}`;

        if (!trimmedYear) {
            toast.error('Please enter an academic year');
            return;
        }

        if (!trimmedYear.match(/^\d{4}-\d{4}$/)) {  
            toast.error(`Please use format: YYYY-YYYY (e.g., ${currentAcademicYear})`);
            return;
        }

        const [startYear, endYear] = trimmedYear.split('-').map(Number);

        if (endYear !== startYear + 1) {
            toast.error(`Academic year must be consecutive. Try: ${startYear}-${startYear + 1}`);
            return;
        }

        const validYears = [currentAcademicYear, nextAcademicYear];
        if (!validYears.includes(trimmedYear)) {
            toast.error(`Can only create calendar for: ${validYears.join(' or ')}`);
            return;
        }

        if (academicCalendars.some(cal => cal.academicYear === trimmedYear)) {
            toast.error(`${trimmedYear} calendar already exists`);
            return;
        }

        try {
            await dispatch(createAcademicCalendar(trimmedYear)).unwrap();
            setNewAcademicYear('');
            setCreateModalOpen(false);
            toast.success(`🎉 ${trimmedYear} calendar created successfully!`);
        } catch (error: any) {
            toast.error(error.message || 'Failed to create academic calendar');
        }
    };

    const handleQuickCreate = () => {
        const currentYear = new Date().getFullYear();
        const nextYear = currentYear + 1;
        handleCreateCalendar(`${currentYear}-${nextYear}`);
    };

    const handleSelectCalendar = async (academicYear: string, semester: 'sem_odd' | 'sem_even') => {
        setSelectedSemesterLoading(prev => ({ ...prev, [academicYear]: semester }));
        
        try {
            await dispatch(selectAcademicCalendar({ academicYear, semester })).unwrap();
            toast.success(`Selected ${academicYear} - ${semester === 'sem_odd' ? 'Odd Semester' : 'Even Semester'}`);
        } catch {
            toast.error('Failed to select calendar');

            setSelectedSemesterLoading(prev => ({ ...prev, [academicYear]: null }));
        }
    };

    const handleEditDates = (academicYear: string) => {
        setEditingDates(prev => ({ ...prev, [academicYear]: true }));
        const calendar = academicCalendars.find(cal => cal.academicYear === academicYear);
        if (calendar) {
            setSemesterDates(prev => ({
                ...prev,
                [academicYear]: {
                    sem_odd: {
                        startDate: calendar.sem_odd.startDate,
                        endDate: calendar.sem_odd.endDate
                    },
                    sem_even: {
                        startDate: calendar.sem_even.startDate,
                        endDate: calendar.sem_even.endDate
                    }
                }
            }));
        }
    };

    const handleSaveDates = async (academicYear: string) => {
        try {
            const dates = semesterDates[academicYear];

            await dispatch(updateSemesterDates({
                academicYear,
                semester: 'sem_odd',
                dates: dates.sem_odd
            })).unwrap();

            await dispatch(updateSemesterDates({
                academicYear,
                semester: 'sem_even',
                dates: dates.sem_even
            })).unwrap();

            setEditingDates(prev => ({ ...prev, [academicYear]: false }));
            toast.success('Semester dates updated successfully!');
        } catch{
            toast.error('Failed to update semester dates');
        }
    };

    const handleCancelEdit = (academicYear: string) => {
        setEditingDates(prev => ({ ...prev, [academicYear]: false }));
    };

    const handleDeleteCalendar = async (academicYear: string) => {
        try {
            await dispatch(deleteAcademicCalendar(academicYear)).unwrap();
            setDeleteDialogOpen(prev => ({ ...prev, [academicYear]: false }));
            toast.success('Academic calendar deleted successfully!');
        } catch {
            toast.error('Failed to delete academic calendar');
        }
    };

    const handleDateChange = (academicYear: string, semester: 'sem_odd' | 'sem_even', field: 'startDate' | 'endDate', value: string) => {
        setSemesterDates(prev => ({
            ...prev,
            [academicYear]: {
                ...prev[academicYear],
                [semester]: {
                    ...prev[academicYear][semester],
                    [field]: new Date(value)
                }
            }
        }));
    };

    const formatDate = (date: Date | string) => {
        if (!date) return 'Not set';
        try {
            return new Date(date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch {
            return 'Invalid date';
        }
    };

    const hasValidDates = (calendar: any) => {
        return calendar.sem_odd.startDate && calendar.sem_odd.endDate &&
            calendar.sem_even.startDate && calendar.sem_even.endDate;
    };

    const hasValidSemesterDates = (calendar: any, semester: 'sem_odd' | 'sem_even') => {
        return calendar[semester].startDate && calendar[semester].endDate;
    }; 

    const filteredCalendars = academicCalendars
        .filter(calendar => 
            calendar.academicYear.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => b.academicYear.localeCompare(a.academicYear));

    // If a semester is selected, show the calendar view
    if (selectedAcademicCalendar && selectedSemester) {
        return <CalendarView />;
    }

    const CalendarCard = ({ calendar }: { calendar: any }) => (
        <Card className="group hover:shadow-lg transition-all duration-300 border-0 bg-gradient-to-br from-white to-gray-50/50 backdrop-blur-sm">
            <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Calendar className="w-4 h-4 text-blue-600" />
                            </div>
                            <CardTitle className="text-xl font-bold text-gray-900">
                                {calendar.academicYear}
                            </CardTitle>
                        </div>
                        <CardDescription className="text-gray-600">
                            Academic Year Calendar
                        </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                        {hasValidDates(calendar) ? (
                            <Badge className="bg-green-500/10 text-green-700 border-green-200">
                                Ready
                            </Badge>
                        ) : (
                            <Badge variant="outline" className="bg-amber-500/10 text-amber-700 border-amber-200">
                                Setup Required
                            </Badge>
                        )}
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Semester Status Overview */}
                 
                {/* Quick Action Buttons */}
                <div className="flex gap-2"> 
                    {/* Quick Select Buttons */}
                    <div className="flex gap-1">
                        <Button
                            onClick={() => hasValidSemesterDates(calendar, 'sem_odd') && handleSelectCalendar(calendar.academicYear, 'sem_odd')}
                            disabled={!hasValidSemesterDates(calendar, 'sem_odd') || selectedSemesterLoading[calendar.academicYear] === 'sem_odd'}
                            variant="outline"
                            className="text-xs px-2"
                            size="sm"
                        >
                            {selectedSemesterLoading[calendar.academicYear] === 'sem_odd' ? (
                               '📚 Odd'
                            ) : (
                                '📚 Odd'
                            )}
                        </Button>
                        <Button
                            onClick={() => hasValidSemesterDates(calendar, 'sem_even') && handleSelectCalendar(calendar.academicYear, 'sem_even')}
                            disabled={!hasValidSemesterDates(calendar, 'sem_even') || selectedSemesterLoading[calendar.academicYear] === 'sem_even'}
                            variant="outline"
                            className="text-xs px-2"
                            size="sm"
                        >
                            {selectedSemesterLoading[calendar.academicYear] === 'sem_even' ? (
                                '🎯 Even'
                            ) : (
                                '🎯 Even'
                            )}
                        </Button>
                    </div>
                </div>

                {/* Expanded Details */}
               
                    <div className="pt-4 border-t border-gray-200 space-y-4">
                        {editingDates[calendar.academicYear] ? (
                            <div className="space-y-4">
                                {(['sem_odd', 'sem_even'] as const).map((semester) => (
                                    <div key={semester} className="space-y-3">
                                        <Label className="text-sm font-medium">
                                            {semester === 'sem_odd' ? '📚 Odd Semester' : '🎯 Even Semester'}
                                        </Label>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="space-y-2">
                                                <Label className="text-xs">Start Date</Label>
                                                <Input
                                                    type="date"
                                                    value={semesterDates[calendar.academicYear]?.[semester]?.startDate.split('T')[0] || ''}
                                                    onChange={(e) => handleDateChange(calendar.academicYear, semester, 'startDate', e.target.value)}
                                                    className="text-sm"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs">End Date</Label>
                                                <Input
                                                    type="date"
                                                    value={semesterDates[calendar.academicYear]?.[semester]?.endDate.split('T')[0] || ''}
                                                    onChange={(e) => handleDateChange(calendar.academicYear, semester, 'endDate', e.target.value)}
                                                    className="text-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <div className="flex gap-2 pt-2">
                                    <Button
                                        size="sm"
                                        onClick={() => handleSaveDates(calendar.academicYear)}
                                        className="flex-1 bg-green-600 hover:bg-green-700"
                                    >
                                        <Check className="w-4 h-4 mr-1" />
                                        Save Changes
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleCancelEdit(calendar.academicYear)}
                                        className="flex-1"
                                    >
                                        <X className="w-4 h-4 mr-1" />
                                        Cancel
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {(['sem_odd', 'sem_even'] as const).map((semester) => (
                                    <div key={semester} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2 h-2 rounded-full ${
                                                hasValidSemesterDates(calendar, semester)
                                                    ? 'bg-green-400' 
                                                    : 'bg-gray-300'
                                            }`} />
                                            <div>
                                                <span className="text-sm font-medium">
                                                    {semester === 'sem_odd' ? '📚 Odd Semester' : '🎯 Even Semester'}
                                                </span>
                                                {!hasValidSemesterDates(calendar, semester) && (
                                                    <div className="text-xs text-amber-600">
                                                        Dates not set
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="text-right text-sm">
                                            {hasValidSemesterDates(calendar, semester) ? (
                                                <>
                                                    <div className="text-gray-900">
                                                        {formatDate(calendar[semester].startDate)}
                                                    </div>
                                                    <div className="text-gray-600 text-xs">
                                                        to {formatDate(calendar[semester].endDate)}
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="text-gray-500 text-xs">
                                                    Not configured
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => handleEditDates(calendar.academicYear)}
                                        className="flex-1 text-sm"
                                        size="sm"
                                    >
                                        <Edit className="w-4 h-4 mr-1" />
                                        Edit Dates
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => setDeleteDialogOpen(prev => ({ ...prev, [calendar.academicYear]: true }))}
                                        className="text-red-600 border-red-200 hover:bg-red-50"
                                        size="sm"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div> 
            </CardContent>
        </Card>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                            <GraduationCap className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-900 to-indigo-900 bg-clip-text text-transparent">
                                Academic Calendar
                            </h1>
                            <p className="text-gray-600 mt-1">
                                Click on any semester to view the calendar
                            </p>
                        </div>
                    </div>
                    
                    <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-blue-600 hover:bg-blue-700 shadow-lg">
                                <Plus className="w-4 h-4 mr-2" />
                                New Calendar
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <BookOpen className="w-5 h-5" />
                                    Create Academic Calendar
                                </DialogTitle>
                                <DialogDescription>
                                    Start a new academic year calendar for your institution.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <Label htmlFor="academic-year">Academic Year</Label>
                                    <Input
                                        id="academic-year"
                                        placeholder="2024-2025"
                                        value={newAcademicYear}
                                        onChange={(e) => setNewAcademicYear(e.target.value)}
                                    />
                                    <p className="text-xs text-gray-500">
                                        Format: YYYY-YYYY (e.g., 2024-2025)
                                    </p>
                                </div>
                                <Button
                                    onClick={handleQuickCreate}
                                    variant="outline"
                                    className="w-full"
                                >
                                    <Clock className="w-4 h-4 mr-2" />
                                    Create Current Year ({new Date().getFullYear()}-{new Date().getFullYear() + 1})
                                </Button>
                            </div>
                            <DialogFooter>
                                <Button
                                    variant="outline"
                                    onClick={() => setCreateModalOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={() => handleCreateCalendar()}
                                    disabled={loading || !newAcademicYear}
                                    className="bg-blue-600 hover:bg-blue-700"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Create Calendar
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Stats Bar */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-sm">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Total Calendars</p>
                                    <p className="text-2xl font-bold text-gray-900">{academicCalendars.length}</p>
                                </div>
                                <Calendar className="w-8 h-8 text-blue-600" />
                            </div>
                        </CardContent>
                    </Card>
                    
                    <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-sm">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Ready to Use</p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {academicCalendars.filter(cal => hasValidDates(cal)).length}
                                    </p>
                                </div>
                                <Check className="w-8 h-8 text-green-600" />
                            </div>
                        </CardContent>
                    </Card>
                    
                    <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-sm">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Needs Setup</p>
                                    <p className="text-2xl font-bold text-amber-600">
                                        {academicCalendars.filter(cal => !hasValidDates(cal)).length}
                                    </p>
                                </div>
                                <AlertCircle className="w-8 h-8 text-amber-600" />
                            </div>
                        </CardContent>
                    </Card>
                    
                    <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-sm">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Current Year</p>
                                    <p className="text-2xl font-bold text-indigo-600">
                                        {new Date().getFullYear()}-{new Date().getFullYear() + 1}
                                    </p>
                                </div>
                                <School className="w-8 h-8 text-indigo-600" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Controls */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                            placeholder="Search academic years..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 bg-white/60 backdrop-blur-sm border-0 shadow-sm"
                        />
                    </div>
                    <div className="flex gap-2">
                        <Select value={viewMode} onValueChange={(value: 'grid' | 'list') => setViewMode(value)}>
                            <SelectTrigger className="w-[120px] bg-white/60 backdrop-blur-sm border-0 shadow-sm">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="grid">Grid View</SelectItem>
                                <SelectItem value="list">List View</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button variant="outline" className="bg-white/60 backdrop-blur-sm border-0 shadow-sm">
                            <Filter className="w-4 h-4 mr-2" />
                            Filter
                        </Button>
                    </div>
                </div>

                {/* Calendar Grid */}
                {filteredCalendars.length === 0 ? (
                    <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-sm">
                        <CardContent className="text-center py-16">
                            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-600 mb-2">
                                {searchTerm ? 'No calendars found' : 'No Academic Calendars'}
                            </h3>
                            <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                                {searchTerm 
                                    ? `No calendars found matching "${searchTerm}". Try a different search term.`
                                    : 'Get started by creating your first academic calendar for the current year.'
                                }
                            </p>
                            <Button onClick={() => setCreateModalOpen(true)}>
                                <Plus className="w-4 h-4 mr-2" />
                                Create First Calendar
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className={`grid gap-6 ${
                        viewMode === 'grid' 
                            ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                            : 'grid-cols-1'
                    }`}>
                        {filteredCalendars.map((calendar) => (
                            <CalendarCard key={calendar._id} calendar={calendar} />
                        ))}
                    </div>
                )}

                {/* Delete Confirmation Dialogs */}
                {filteredCalendars.map((calendar) => (
                    <AlertDialog
                        key={calendar._id}
                        open={deleteDialogOpen[calendar.academicYear] || false}
                        onOpenChange={(open) => setDeleteDialogOpen(prev => ({ ...prev, [calendar.academicYear]: open }))}
                    >
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle className="flex items-center gap-2">
                                    <AlertCircle className="w-5 h-5 text-red-600" />
                                    Delete Academic Calendar
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                    Are you sure you want to delete the academic calendar for <strong>{calendar.academicYear}</strong>?
                                    This action cannot be undone and will permanently remove all associated events, holidays, and exams.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                    onClick={() => handleDeleteCalendar(calendar.academicYear)}
                                    className="bg-red-600 hover:bg-red-700"
                                >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete Calendar
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                ))}
            </div>
        </div>
    );
};

export default AcademicCalendarSelector;
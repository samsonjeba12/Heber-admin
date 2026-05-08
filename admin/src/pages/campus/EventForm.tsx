/* eslint-disable @typescript-eslint/no-explicit-any */
// components/EventForm.tsx
import React, { useState, useEffect } from 'react';
import { format, parseISO, isValid } from 'date-fns';
import { Calendar, X, BookOpen, PartyPopper, Calendar as CalendarIcon, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface EventFormProps {
    selectedDate: Date | null;
    onClose: () => void;
    onSubmit: (formData: any) => void;
    existingEvents?: any[];
    currentCalendar?: any;
    editingItem?: any;
    editingItemType?: 'event' | 'holiday' | 'examination' | null;
}

interface ValidationErrors {
    name?: string;
    date?: string;
    endDate?: string;
    monthMatch?: string;
    eventType?: string;
    eventFor?: string;
    holidayType?: string;
    examType?: string;
    workingDays?: string;
}

const EventForm: React.FC<EventFormProps> = ({
    selectedDate,
    onClose,
    onSubmit,
    existingEvents = [],
    currentCalendar,
    editingItem,
    editingItemType
}) => {
    const [activeTab, setActiveTab] = useState('event');
    const [formData, setFormData] = useState({
        // Common fields
        name: '',
        description: '',
        date: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '',
        endDate: '',

        // Event specific
        eventType: 'academic',
        eventFor: 'students',

        // Holiday specific
        holidayType: 'college_holiday',

        // Examination specific
        examType: 'internal1',
        workingDays: 1,
        period: '',
    });

    const [semesterId, setSemesterId] = useState('');
    const [monthName, setMonthName] = useState('');
    const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Helper function to get semesterId from semester name
    const getSemesterIdFromName = (semesterName: string): string => {
        if (!currentCalendar) return '';
        
        const semester = currentCalendar.semesters.find((sem: any) => 
            sem.name === semesterName
        );
        return semester?.semesterId || '';
    };

    // Helper function to get semester name from semesterId
    const getSemesterNameFromId = (semesterId: string): string => {
        if (!currentCalendar) return '';
        
        const semester = currentCalendar.semesters.find((sem: any) => 
            sem.semesterId === semesterId
        );
        return semester?.name || '';
    };

    // Populate form when editing an item
    useEffect(() => {
        if (editingItem && editingItemType) {
            const itemData = editingItem;
            
            setFormData({
                name: itemData.name || '',
                description: itemData.description || '',
                date: itemData.date ? format(new Date(itemData.date), 'yyyy-MM-dd') : 
                      (itemData.startDate ? format(new Date(itemData.startDate), 'yyyy-MM-dd') : ''),
                endDate: itemData.endDate ? format(new Date(itemData.endDate), 'yyyy-MM-dd') : '',
                
                // Event specific
                eventType: itemData.eventType || 'academic',
                eventFor: itemData.eventFor || 'students',

                // Holiday specific
                holidayType: itemData.type || itemData.holidayType || 'college_holiday',

                // Examination specific
                examType: itemData.examType || itemData.type || 'internal1',
                workingDays: itemData.workingDays || 1,
                period: itemData.period || '',
            });

            // Set semesterId and monthName from editing item
            if (itemData.semesterId) {
                setSemesterId(itemData.semesterId);
            } else if (itemData.semester) {
                setSemesterId(getSemesterIdFromName(itemData.semester));
            }

            if (itemData.month) {
                setMonthName(itemData.month);
            }

            // Set the active tab based on editing item type
            setActiveTab(editingItemType);
        }
    }, [editingItem, editingItemType, currentCalendar]);

    // Update form data when selectedDate changes (only if not editing)
    useEffect(() => {
        if (selectedDate && !editingItem) {
            const newDate = format(selectedDate, 'yyyy-MM-dd');
            setFormData(prev => ({
                ...prev,
                date: newDate
            }));
            
            // Clear validation errors when date changes
            setValidationErrors(prev => ({
                ...prev,
                date: undefined,
                monthMatch: undefined
            }));
        }
    }, [selectedDate, editingItem]);

    // Find semesterId and month for the selected date
    useEffect(() => {
        if (selectedDate && currentCalendar) {
            console.log('🕵️‍♂️ Finding semester and month for date:', selectedDate);
            
            const found = findSemesterAndMonthForDate(currentCalendar, selectedDate);
            console.log('Found semester and month:', found);

            if (found) {
                setSemesterId(found.semester.semesterId);
                setMonthName(found.month.name);
                console.log('✅ Set semesterId:', found.semester.semesterId);
                console.log('✅ Set monthName:', found.month.name);
                
                // Clear month match error when found
                setValidationErrors(prev => ({
                    ...prev,
                    monthMatch: undefined
                }));
            } else {
                console.warn('❌ Could not find semester and month for date:', selectedDate);
                setSemesterId('');
                setMonthName('');
                
                // Set month match error
                setValidationErrors(prev => ({
                    ...prev,
                    monthMatch: 'Cannot find semester and month for this date. Please ensure the date falls within the academic year.'
                }));
            }
        }
    }, [selectedDate, currentCalendar]);

    // Event type options
    const eventTypes = [
        { value: 'academic', label: 'Academic', icon: '📚' },
        { value: 'training', label: 'Training', icon: '💼' },
        { value: 'orientation', label: 'Orientation', icon: '👋' },
        { value: 'spiritual', label: 'Spiritual', icon: '🙏' },
        { value: 'meeting', label: 'Meeting', icon: '🤝' },
        { value: 'awareness', label: 'Awareness', icon: '📢' },
        { value: 'research', label: 'Research', icon: '🔬' },
        { value: 'administrative', label: 'Administrative', icon: '📋' },
        { value: 'cultural', label: 'Cultural', icon: '🎭' },
        { value: 'sports', label: 'Sports', icon: '⚽' },
    ];

    const eventForOptions = [
        { value: 'students', label: 'Students' },
        { value: 'staff', label: 'Staff' },
        { value: 'common', label: 'Common' },
    ];

    const holidayTypes = [
        { value: 'college_holidays', label: 'College Holiday' },
        { value: 'national_holidays', label: 'National Holiday' },
    ];

    const examTypes = [
        { value: 'internal1', label: 'Internal Examination I' },
        { value: 'internal2', label: 'Internal Examination II' },
        { value: 'endSemester', label: 'End Semester Examination' },
        { value: 'practicals', label: 'Practical Examination' },
    ];

    // Validation functions
    const validateForm = (): boolean => {
        const errors: ValidationErrors = {};

        // Common validations
        if (!formData.name.trim()) {
            errors.name = 'Name is required';
        }

        if (!formData.date) {
            errors.date = 'Date is required';
        } else {
            const dateObj = parseISO(formData.date);
            if (!isValid(dateObj)) {
                errors.date = 'Invalid date format';
            }
        }

        // Validate month match
        if (formData.date) {
            const dateObj = parseISO(formData.date);
            const dateMonthYear = format(dateObj, 'MMMM yyyy');
            
            if (monthName && dateMonthYear !== monthName) {
                errors.monthMatch = `Selected date (${format(dateObj, 'MMMM d, yyyy')}) does not belong to ${monthName}. Please select a date within ${monthName}.`;
            }
        }

        // End date validation
        if (formData.endDate) {
            const startDate = parseISO(formData.date);
            const endDate = parseISO(formData.endDate);
            
            if (!isValid(endDate)) {
                errors.endDate = 'Invalid end date format';
            } else if (endDate < startDate) {
                errors.endDate = 'End date cannot be before start date';
            }
        }

        // Type-specific validations
        if (activeTab === 'event') {
            if (!formData.eventFor || formData.eventFor.trim() === '') {
                errors.eventFor = 'Event audience is required';
            }
        }

        if (activeTab === 'examination') {
            if (!formData.endDate) {
                errors.endDate = 'End date is required for examinations';
            }
            if (!formData.workingDays || formData.workingDays < 1) {
                errors.workingDays = 'Working days must be at least 1';
            }
            if (formData.workingDays > 30) {
                errors.workingDays = 'Working days cannot exceed 30';
            }
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Handle input changes with validation
    const handleInputChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        
        // Clear specific field error when user starts typing
        if (validationErrors[field as keyof ValidationErrors]) {
            setValidationErrors(prev => ({
                ...prev,
                [field]: undefined
            }));
        }
    };

    // Handle date changes with month validation
    const handleDateChange = (field: 'date' | 'endDate', value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        
        // Clear date errors
        setValidationErrors(prev => ({
            ...prev,
            [field]: undefined,
            monthMatch: field === 'date' ? undefined : prev.monthMatch
        }));

        // Auto-update period for examinations
        if (activeTab === 'examination' && field === 'date' && !formData.period) {
            const period = `${value}_${formData.endDate || value}`;
            setFormData(prev => ({ ...prev, period }));
        }
    };

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        if (!validateForm()) {
            setIsSubmitting(false);
            return;
        }

        const baseData = {
            name: formData.name.trim(),
            description: formData.description.trim(),
            date: new Date(formData.date).toISOString(),
            endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
        };

        let itemData;
        const type = activeTab as 'event' | 'holiday' | 'examination';

        switch (activeTab) {
            case 'event':
                itemData = {
                    ...baseData,
                    eventType: formData.eventType,
                    eventFor: formData.eventFor,
                };
                break;

            case 'holiday':
                itemData = {
                    ...baseData,
                    type: formData.holidayType,
                };
                break;

            case 'examination':
                itemData = {
                    ...baseData,
                    examType: formData.examType,
                    workingDays: formData.workingDays,
                    period: formData.period || `${formData.date}_${formData.endDate || formData.date}`,
                };
                break;

            default:
                itemData = baseData;
        }

        console.log('Submitting form data:', {
            type: editingItem ? editingItemType : type,
            itemData,
            semesterId, // Send semesterId instead of semesterName
            monthName
        });

        try {
            await onSubmit({
                type: editingItem ? editingItemType : type,
                itemData,
                semesterId, // Use semesterId in payload
                monthName
            });
            onClose();
        } catch (error) {
            console.error('Failed to submit form:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!selectedDate) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b">
                    <CardTitle className="flex items-center gap-2 text-xl">
                        <Calendar className="h-6 w-6 text-blue-600" />
                        {editingItem ? `Edit ${editingItemType}` : 'Create Calendar Item'}
                    </CardTitle>
                    <Button variant="ghost" size="icon" onClick={onClose}>
                        <X className="h-4 w-4" />
                    </Button>
                </CardHeader>
                <CardContent className="pt-6">
                    {/* Selected Date and Location Info */}
                    <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-blue-700">Selected Date</p>
                                <p className="text-lg font-semibold text-blue-900">
                                    {format(selectedDate, 'MMMM d, yyyy')}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-blue-700">Location</p>
                                <p className="text-sm text-blue-800">
                                    {semesterId && monthName ? (
                                        <span>
                                            {getSemesterNameFromId(semesterId)} • {monthName}
                                            <br />
                                            <span className="text-xs text-gray-600">ID: {semesterId}</span>
                                        </span>
                                    ) : (
                                        <span className="text-orange-600">Finding semester and month...</span>
                                    )}
                                </p>
                            </div>
                        </div>
                        {editingItem && (
                            <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                                <p className="text-sm text-yellow-800">
                                    <strong>Editing Mode:</strong> You are editing an existing {editingItemType}.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Validation Alert */}
                    {validationErrors.monthMatch && (
                        <Alert variant="destructive" className="mb-4">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                {validationErrors.monthMatch}
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* Item Type Tabs */}
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
                        <TabsList className="grid grid-cols-3 mb-4">
                            <TabsTrigger 
                                value="event" 
                                className="flex items-center gap-2"
                                disabled={!!editingItem}
                            >
                                <CalendarIcon className="h-4 w-4" />
                                Event
                            </TabsTrigger>
                            <TabsTrigger 
                                value="holiday" 
                                className="flex items-center gap-2"
                                disabled={!!editingItem}
                            >
                                <PartyPopper className="h-4 w-4" />
                                Holiday
                            </TabsTrigger>
                            <TabsTrigger 
                                value="examination" 
                                className="flex items-center gap-2"
                                disabled={!!editingItem}
                            >
                                <BookOpen className="h-4 w-4" />
                                Examination
                            </TabsTrigger>
                        </TabsList>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Common Fields */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Name *</Label>
                                    <Input
                                        id="name"
                                        value={formData.name}
                                        onChange={(e) => handleInputChange('name', e.target.value)}
                                        placeholder={`Enter ${activeTab} name`}
                                        className={validationErrors.name ? 'border-red-500' : ''}
                                    />
                                    {validationErrors.name && (
                                        <p className="text-red-500 text-sm">{validationErrors.name}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="date">Date *</Label>
                                    <Input
                                        id="date"
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => handleDateChange('date', e.target.value)}
                                        className={validationErrors.date ? 'border-red-500' : ''}
                                    />
                                    {validationErrors.date && (
                                        <p className="text-red-500 text-sm">{validationErrors.date}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => handleInputChange('description', e.target.value)}
                                    placeholder={`Enter ${activeTab} description`}
                                    rows={3}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="endDate">
                                    End Date {activeTab === 'examination' ? '(Required)' : '(Optional)'}
                                </Label>
                                <Input
                                    id="endDate"
                                    type="date"
                                    value={formData.endDate}
                                    onChange={(e) => handleDateChange('endDate', e.target.value)}
                                    className={validationErrors.endDate ? 'border-red-500' : ''}
                                    min={formData.date}
                                />
                                {validationErrors.endDate && (
                                    <p className="text-red-500 text-sm">{validationErrors.endDate}</p>
                                )}
                            </div>

                            {/* Type Specific Fields */}
                            <TabsContent value="event" className="space-y-4 mt-0">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="eventType">Event Type</Label>
                                        <Select
                                            value={formData.eventType}
                                            onValueChange={(value) => handleInputChange('eventType', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {eventTypes.map(type => (
                                                    <SelectItem key={type.value} value={type.value}>
                                                        <span className="flex items-center gap-2">
                                                            <span>{type.icon}</span>
                                                            {type.label}
                                                        </span>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="eventFor">Event For *</Label>
                                        <Select
                                            value={formData.eventFor}
                                            onValueChange={(value) => handleInputChange('eventFor', value)}
                                        >
                                            <SelectTrigger className={validationErrors.eventFor ? 'border-red-500' : ''}>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {eventForOptions.map(option => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {validationErrors.eventFor && (
                                            <p className="text-red-500 text-sm">{validationErrors.eventFor}</p>
                                        )}
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="holiday" className="space-y-4 mt-0">
                                <div className="space-y-2">
                                    <Label htmlFor="holidayType">Holiday Type</Label>
                                    <Select
                                        value={formData.holidayType}
                                        onValueChange={(value) => handleInputChange('holidayType', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {holidayTypes.map(type => (
                                                <SelectItem key={type.value} value={type.value}>
                                                    {type.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </TabsContent>

                            <TabsContent value="examination" className="space-y-4 mt-0">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="examType">Exam Type</Label>
                                        <Select
                                            value={formData.examType}
                                            onValueChange={(value) => handleInputChange('examType', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {examTypes.map(type => (
                                                    <SelectItem key={type.value} value={type.value}>
                                                        {type.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="workingDays">Working Days</Label>
                                        <Input
                                            id="workingDays"
                                            type="number"
                                            min="1"
                                            max="30"
                                            value={formData.workingDays}
                                            onChange={(e) => handleInputChange('workingDays', parseInt(e.target.value) || 1)}
                                            className={validationErrors.workingDays ? 'border-red-500' : ''}
                                        />
                                        {validationErrors.workingDays && (
                                            <p className="text-red-500 text-sm">{validationErrors.workingDays}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="period">Exam Period (Auto-generated)</Label>
                                    <Input
                                        id="period"
                                        value={formData.period || `${formData.date}_${formData.endDate || formData.date}`}
                                        onChange={(e) => handleInputChange('period', e.target.value)}
                                        placeholder="Will be auto-generated from dates"
                                    />
                                </div>
                            </TabsContent>

                            {/* Existing Events */}
                            {existingEvents.length > 0 && !editingItem && (
                                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                    <Label className="text-sm font-medium text-yellow-800 mb-2 block">
                                        Existing Items on This Date
                                    </Label>
                                    <div className="space-y-1 max-h-32 overflow-y-auto">
                                        {existingEvents.map((event, index) => (
                                            <div key={index} className="flex items-center justify-between p-2 bg-white rounded text-sm">
                                                <span className="text-gray-700">{event.name}</span>
                                                <Badge variant="outline" className="text-xs">
                                                    {event.eventType || 'event'}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Submit Buttons */}
                            <div className="flex gap-3 pt-6 border-t">
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={onClose} 
                                    className="flex-1"
                                    disabled={isSubmitting}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    className="flex-1"
                                    disabled={!semesterId || !monthName || isSubmitting}
                                >
                                    {isSubmitting 
                                        ? 'Saving...' 
                                        : editingItem 
                                            ? `Update ${editingItemType}` 
                                            : `Create ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}`
                                    }
                                </Button>
                            </div>

                            {(!semesterId || !monthName) && !validationErrors.monthMatch && (
                                <div className="text-center text-orange-600 text-sm">
                                    <p>⚠️ Cannot determine semester and month for this date.</p>
                                    <p>Please ensure the date falls within the academic year.</p>
                                </div>
                            )}
                        </form>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
};

// Helper function to find semester and month for a date
const findSemesterAndMonthForDate = (calendar: any, date: Date) => {
    if (!calendar?.semesters) return null;

    const targetDate = new Date(date);
    const targetMonth = targetDate.getMonth();
    const targetYear = targetDate.getFullYear();
    
    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    // Find exact match by month name and year
    for (const semester of calendar.semesters) {
        for (const month of semester.months) {
            const [monthName, yearStr] = month.name.split(' ');
            const monthYear = parseInt(yearStr);
            const monthIndex = monthNames.findIndex(m => 
                m.toLowerCase() === monthName.toLowerCase()
            );
            
            if (monthIndex === targetMonth && monthYear === targetYear) {
                return { semester, month };
            }
        }
    }

    return null;
};

export default EventForm;
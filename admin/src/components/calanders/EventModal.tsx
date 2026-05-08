import React, { useState, useEffect } from 'react';
import type { CalendarEvent, AddEventFormData, EventType, HolidayType, ExamType } from '@/types/calendar.types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import {
    CalendarIcon,
    Clock,
    Tag,
    FileText,
    School,
    PartyPopper,
    BookOpen,
    MapPin,
    Users,
    Trophy,
    Building,
    GraduationCap,
    TestTube,
    FileQuestion
} from 'lucide-react';

interface EventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (eventData: Omit<CalendarEvent, 'id' | '_id'>) => void;
    onUpdate?: (event: CalendarEvent) => void;
    selectedDate?: Date | null; // Changed to Date
    event?: CalendarEvent | null;
    mode: 'add' | 'edit';
    semester?: string;
    academicYear?: string;
}

const EventModal: React.FC<EventModalProps> = ({
    isOpen,
    onClose,
    onSave,
    onUpdate,
    selectedDate,
    event,
    mode,
}) => {
    const [formData, setFormData] = useState<AddEventFormData>({
        title: '',
        description: '',
        remarks: '',
        type: 'event',
        eventType: 'Common Events',
        holidayType: 'National',
        examType: 'internal1',
        startDate: selectedDate?.toISOString() || new Date().toISOString(),
        endDate: selectedDate?.toISOString() || new Date().toISOString(),
        startTime: '09:00',
        endTime: '17:00',
        allDay: false,
        color: '#3b82f6',
    });

    const [activeTab, setActiveTab] = useState<'details' | 'schedule'>('details');

    const eventTypeConfig = {
        'Sports': { icon: Trophy, color: '#ef4444', description: 'Sports competitions and events' },
        'Department': { icon: Building, color: '#8b5cf6', description: 'Department-specific activities' },
        'Staff': { icon: Users, color: '#06b6d4', description: 'Staff meetings and events' },
        'Student': { icon: GraduationCap, color: '#10b981', description: 'Student-focused activities' },
        'Common Events': { icon: PartyPopper, color: '#3b82f6', description: 'General college events' }
    };

    const holidayTypeConfig = {
        'National': { icon: MapPin, color: '#ef4444', description: 'National public holidays' },
        'College': { icon: School, color: '#f59e0b', description: 'College-specific holidays' }
    };

    const examTypeConfig = {
        'internal1': { icon: BookOpen, color: '#10b981', description: 'First internal assessment' },
        'internal2': { icon: BookOpen, color: '#06b6d4', description: 'Second internal assessment' },
        'practical': { icon: TestTube, color: '#ec4899', description: 'Practical examinations' },
        'ese': { icon: FileQuestion, color: '#8b5cf6', description: 'End semester examinations' }
    };

    useEffect(() => {
        if (mode === 'edit' && event) {
            // Convert string dates to Date objects
            const startDate = new Date(event.startDate);
            const endDate = new Date(event.endDate);

            setFormData({
                title: event.title,
                description: event.description || '',
                remarks: event.remarks || '',
                type: event.type,
                eventType: event.eventType || 'Common Events',
                holidayType: event.holidayType || 'National',
                examType: event.examType || 'internal1',
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                startTime: event.startTime || '09:00',
                endTime: event.endTime || '17:00',
                allDay: event.allDay,
                color: event.color,
            });
        } else if (mode === 'add') {
            const defaultDate = selectedDate || new Date();
            setFormData(prev => ({
                ...prev,
                title: '',
                description: '',
                remarks: '',
                startDate: defaultDate.toISOString(),
                endDate: defaultDate.toISOString(),
                type: 'event',
                eventType: 'Common Events',
                holidayType: 'National',
                examType: 'internal1',
                startTime: '09:00',
                endTime: '17:00',
                allDay: false,
                color: eventTypeConfig['Common Events'].color
            }));
        }
    }, [mode, event, selectedDate]);

    const handleTypeChange = (type: 'event' | 'holiday' | 'exam') => {
        let color = '#3b82f6';
        let eventType: EventType = 'Common Events';
        let holidayType: HolidayType = 'National';
        let examType: ExamType = 'internal1';

        if (type === 'event') {
            color = eventTypeConfig['Common Events'].color;
        } else if (type === 'holiday') {
            color = holidayTypeConfig['National'].color;
        } else if (type === 'exam') {
            color = examTypeConfig['internal1'].color;
        }

        setFormData(prev => ({
            ...prev,
            type,
            eventType,
            holidayType,
            examType,
            color
        }));
    };

    const handleEventTypeChange = (eventType: EventType) => {
        setFormData(prev => ({
            ...prev,
            eventType,
            color: eventTypeConfig[eventType].color
        }));
    };

    const handleHolidayTypeChange = (holidayType: HolidayType) => {
        setFormData(prev => ({
            ...prev,
            holidayType,
            color: holidayTypeConfig[holidayType].color
        }));
    };

    const handleExamTypeChange = (examType: ExamType) => {
        setFormData(prev => ({
            ...prev,
            examType,
            color: examTypeConfig[examType].color
        }));
    };

    const handleAllDayChange = (allDay: boolean) => {
        setFormData(prev => ({
            ...prev,
            allDay,
            startTime: allDay ? '' : '09:00',
            endTime: allDay ? '' : '17:00'
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title.trim()) return;

        const eventData: Omit<CalendarEvent, 'id' | '_id'> = {
            title: formData.title.trim(),
            description: formData.description?.trim() || '',
            remarks: formData.remarks?.trim() || '',
            type: formData.type,
            eventType: formData.type === 'event' ? formData.eventType : undefined,
            holidayType: formData.type === 'holiday' ? formData.holidayType : undefined,
            examType: formData.type === 'exam' ? formData.examType : undefined,
            startDate: formData.startDate,
            endDate: formData.endDate,
            startTime: formData.allDay ? undefined : formData.startTime,
            endTime: formData.allDay ? undefined : formData.endTime,
            allDay: formData.allDay,
            color: formData.color,
            createdAt: event?.createdAt,
            updatedAt: new Date(),
        };

        if (mode === 'edit' && event && onUpdate) {
            onUpdate({
                ...event,
                ...eventData,
                id: event.id,
                _id: event._id
            });
        } else {
            onSave(eventData);
        }

        onClose();
    };

    const resetForm = () => {
        const defaultDate = selectedDate || new Date();
        setFormData({
            title: '',
            description: '',
            remarks: '',
            type: 'event',
            eventType: 'Common Events',
            holidayType: 'National',
            examType: 'internal1',
            startDate: defaultDate.toISOString(),
            endDate: defaultDate.toISOString(),
            startTime: '09:00',
            endTime: '17:00',
            allDay: false,
            color: eventTypeConfig['Common Events'].color,
        });
        setActiveTab('details');
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const getTypeConfig = () => {
        switch (formData.type) {
            case 'event':
                return eventTypeConfig[formData.eventType!];
            case 'holiday':
                return holidayTypeConfig[formData.holidayType!];
            case 'exam':
                return examTypeConfig[formData.examType!];
            default:
                return eventTypeConfig['Common Events'];
        }
    };

    const currentConfig = getTypeConfig();
    const IconComponent = currentConfig.icon;

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="w-[95vw] max-h-[95vh] overflow-y-auto p-0">
                <div className="grid grid-cols-1 lg:grid-cols-3">
                    {/* Left Sidebar - Type Selection */}
                    <div className="lg:col-span-1 bg-gradient-to-b from-slate-50 to-slate-100 p-6 border-r">
                        <DialogHeader className="text-left">
                            <DialogTitle className="flex items-center gap-2 text-xl">
                                <IconComponent className="w-5 h-5" style={{ color: currentConfig.color }} />
                                {mode === 'add' ? 'Create New Event' : 'Edit Event'}
                            </DialogTitle>
                        </DialogHeader>

                        {/* Event Type Selection */}
                        <div className="space-y-6 mt-6">
                            <div>
                                <Label className="text-sm font-semibold text-slate-700 mb-3 block">
                                    Event Category
                                </Label>
                                <div className="space-y-2">
                                    {(['event', 'holiday', 'exam'] as const).map((type) => (
                                        <Button
                                            key={type}
                                            type="button"
                                            variant={formData.type === type ? "default" : "outline"}
                                            onClick={() => handleTypeChange(type)}
                                            className="w-full justify-start h-auto py-3 px-4 text-left"
                                            style={{
                                                backgroundColor: formData.type === type ? currentConfig.color : undefined,
                                                borderColor: formData.type === type ? currentConfig.color : undefined
                                            }}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-lg ${formData.type === type ? 'bg-white/20' : 'bg-slate-200'}`}>
                                                    {type === 'event' && <PartyPopper className="w-4 h-4" />}
                                                    {type === 'holiday' && <School className="w-4 h-4" />}
                                                    {type === 'exam' && <BookOpen className="w-4 h-4" />}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="font-medium capitalize">{type}</div>
                                                    <div className="text-xs text-slate-600 opacity-75">
                                                        {type === 'event' && 'College events and activities'}
                                                        {type === 'holiday' && 'Holidays and breaks'}
                                                        {type === 'exam' && 'Examinations and assessments'}
                                                    </div>
                                                </div>
                                            </div>
                                        </Button>
                                    ))}
                                </div>
                            </div>

                            {/* Specific Type Selection */}
                            <div>
                                <Label className="text-sm font-semibold text-slate-700 mb-3 block">
                                    {formData.type === 'event' && 'Event Type'}
                                    {formData.type === 'holiday' && 'Holiday Type'}
                                    {formData.type === 'exam' && 'Exam Type'}
                                </Label>
                                <div className="space-y-2">
                                    {formData.type === 'event' && (
                                        Object.entries(eventTypeConfig).map(([type, config]) => {
                                            const TypeIcon = config.icon;
                                            return (
                                                <Button
                                                    key={type}
                                                    type="button"
                                                    variant={formData.eventType === type ? "default" : "outline"}
                                                    onClick={() => handleEventTypeChange(type as EventType)}
                                                    className="w-full justify-start h-auto py-3 px-4 text-left"
                                                    style={{
                                                        backgroundColor: formData.eventType === type ? config.color : undefined,
                                                        borderColor: formData.eventType === type ? config.color : undefined
                                                    }}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <TypeIcon className="w-4 h-4" />
                                                        <div className="flex-1">
                                                            <div className="font-medium">{type}</div>
                                                            <div className="text-xs text-slate-600 opacity-75">
                                                                {config.description}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Button>
                                            );
                                        })
                                    )}

                                    {formData.type === 'holiday' && (
                                        Object.entries(holidayTypeConfig).map(([type, config]) => {
                                            const TypeIcon = config.icon;
                                            return (
                                                <Button
                                                    key={type}
                                                    type="button"
                                                    variant={formData.holidayType === type ? "default" : "outline"}
                                                    onClick={() => handleHolidayTypeChange(type as HolidayType)}
                                                    className="w-full justify-start h-auto py-3 px-4 text-left"
                                                    style={{
                                                        backgroundColor: formData.holidayType === type ? config.color : undefined,
                                                        borderColor: formData.holidayType === type ? config.color : undefined
                                                    }}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <TypeIcon className="w-4 h-4" />
                                                        <div className="flex-1">
                                                            <div className="font-medium">{type}</div>
                                                            <div className="text-xs text-slate-600 opacity-75">
                                                                {config.description}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Button>
                                            );
                                        })
                                    )}

                                    {formData.type === 'exam' && (
                                        Object.entries(examTypeConfig).map(([type, config]) => {
                                            const TypeIcon = config.icon;
                                            return (
                                                <Button
                                                    key={type}
                                                    type="button"
                                                    variant={formData.examType === type ? "default" : "outline"}
                                                    onClick={() => handleExamTypeChange(type as ExamType)}
                                                    className="w-full justify-start h-auto py-3 px-4 text-left"
                                                    style={{
                                                        backgroundColor: formData.examType === type ? config.color : undefined,
                                                        borderColor: formData.examType === type ? config.color : undefined
                                                    }}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <TypeIcon className="w-4 h-4" />
                                                        <div className="flex-1">
                                                            <div className="font-medium capitalize">
                                                                {type === 'internal1' && 'Internal 1'}
                                                                {type === 'internal2' && 'Internal 2'}
                                                                {type === 'practical' && 'Practical'}
                                                                {type === 'ese' && 'End Semester'}
                                                            </div>
                                                            <div className="text-xs text-slate-600 opacity-75">
                                                                {config.description}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Button>
                                            );
                                        })
                                    )}
                                </div>
                            </div>

                            {/* Color Preview */}
                            <div className="pt-4 border-t">
                                <Label className="text-sm font-semibold text-slate-700 mb-3 block">
                                    Preview
                                </Label>
                                <Card className="p-4 bg-white/50 backdrop-blur-sm">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-12 h-12 rounded-xl border-2 border-white shadow-sm"
                                            style={{ backgroundColor: formData.color }}
                                        />
                                        <div className="flex-1">
                                            <div className="font-semibold text-slate-800">
                                                {formData.type === 'event' && formData.eventType}
                                                {formData.type === 'holiday' && formData.holidayType}
                                                {formData.type === 'exam' && (
                                                    formData.examType === 'internal1' ? 'Internal 1' :
                                                        formData.examType === 'internal2' ? 'Internal 2' :
                                                            formData.examType === 'practical' ? 'Practical' : 'End Semester'
                                                )}
                                            </div>
                                            <div className="text-xs text-slate-600 mt-1">
                                                {currentConfig.description}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        </div>
                    </div>

                    {/* Right Content - Form */}
                    <div className="lg:col-span-2 p-6">
                        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'details' | 'schedule')} className="space-y-6">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="details" className="flex items-center gap-2">
                                    <FileText className="w-4 h-4" />
                                    Details
                                </TabsTrigger>
                                <TabsTrigger value="schedule" className="flex items-center gap-2">
                                    <CalendarIcon className="w-4 h-4" />
                                    Schedule
                                </TabsTrigger>
                            </TabsList>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <TabsContent value="details" className="space-y-6 m-0">
                                    {/* Title */}
                                    <div>
                                        <Label htmlFor="title" className="text-sm font-semibold">
                                            Event Title *
                                        </Label>
                                        <Input
                                            id="title"
                                            type="text"
                                            required
                                            value={formData.title}
                                            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                            placeholder="Enter a descriptive title for the event"
                                            className="mt-2"
                                        />
                                    </div>

                                    {/* Description */}
                                    <div>
                                        <Label htmlFor="description" className="text-sm font-semibold">
                                            Description
                                        </Label>
                                        <Textarea
                                            id="description"
                                            value={formData.description}
                                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                            placeholder="Provide details about the event..."
                                            rows={4}
                                            className="mt-2 resize-none"
                                        />
                                    </div>

                                    {/* Remarks */}
                                    <div>
                                        <Label htmlFor="remarks" className="text-sm font-semibold">
                                            Remarks / Additional Notes
                                        </Label>
                                        <Textarea
                                            id="remarks"
                                            value={formData.remarks}
                                            onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
                                            placeholder="Any additional notes, instructions, or special requirements..."
                                            rows={3}
                                            className="mt-2 resize-none"
                                        />
                                        <p className="text-xs text-slate-500 mt-2">
                                            Use this field for special instructions, requirements, or additional context.
                                        </p>
                                    </div>
                                </TabsContent>

                                <TabsContent value="schedule" className="space-y-6 m-0">
                                    {/* Date Range */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <Label className="text-sm font-semibold mb-2 block">
                                                Start Date *
                                            </Label>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button variant="outline" className="w-full justify-start text-left font-normal h-12">
                                                        <CalendarIcon className="mr-3 h-4 w-4" />
                                                        {format(formData.startDate, 'EEE, MMM dd, yyyy')}
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0">
                                                    <Calendar
                                                        mode="single"
                                                        selected={new Date(formData.startDate)}
                                                        onSelect={(date) => date && setFormData(prev => ({
                                                            ...prev,
                                                            startDate: date.toISOString(),
                                                            endDate: date > new Date(prev.endDate) ? date.toISOString() : prev.endDate
                                                        }))}
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                        </div>

                                        <div>
                                            <Label className="text-sm font-semibold mb-2 block">
                                                End Date *
                                            </Label>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button variant="outline" className="w-full justify-start text-left font-normal h-12">
                                                        <CalendarIcon className="mr-3 h-4 w-4" />
                                                        {format(formData.endDate, 'EEE, MMM dd, yyyy')}
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0">
                                                    <Calendar
                                                        mode="single"
                                                        selected={new Date(formData.endDate)}
                                                        onSelect={(date) => date && setFormData(prev => ({ ...prev, endDate: date.toISOString() }))}
                                                        disabled={{ before: new Date(formData.startDate) }}
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                        </div>
                                    </div>

                                    {/* All Day Checkbox */}
                                    <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                                        <Checkbox
                                            id="allDay"
                                            checked={formData.allDay}
                                            onCheckedChange={(checked) => handleAllDayChange(checked as boolean)}
                                        />
                                        <Label htmlFor="allDay" className="text-sm font-medium flex items-center gap-2">
                                            <Clock className="w-4 h-4" />
                                            All day event
                                        </Label>
                                    </div>

                                    {/* Time Range */}
                                    {!formData.allDay && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <Label className="text-sm font-semibold mb-2 block">Start Time</Label>
                                                <div className="relative">
                                                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                                                    <Input
                                                        type="time"
                                                        value={formData.startTime}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                                                        className="pl-10 h-12"
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <Label className="text-sm font-semibold mb-2 block">End Time</Label>
                                                <div className="relative">
                                                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                                                    <Input
                                                        type="time"
                                                        value={formData.endTime}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                                                        className="pl-10 h-12"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Duration Info */}
                                    <Card className="p-4 bg-blue-50 border-blue-200">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="text-sm font-medium text-blue-900">Event Duration</div>
                                                <div className="text-sm text-blue-700">
                                                    {formData.allDay ? (
                                                        `${format(formData.startDate, 'MMM dd')} - ${format(formData.endDate, 'MMM dd, yyyy')} (All Day)`
                                                    ) : (
                                                        `${format(formData.startDate, 'MMM dd')} ${formData.startTime} - ${format(formData.endDate, 'MMM dd')} ${formData.endTime}`
                                                    )}
                                                </div>
                                            </div>
                                            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                                                {Math.ceil((new Date(formData.endDate).getTime() - new Date(formData.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1} days
                                            </Badge>
                                        </div>
                                    </Card>
                                </TabsContent>

                                {/* Actions */}
                                <div className="flex gap-3 pt-6 border-t">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleClose}
                                        className="flex-1 h-12"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        className="flex-1 h-12"
                                        style={{ backgroundColor: currentConfig.color }}
                                    >
                                        {mode === 'add' ? (
                                            <span className="flex items-center gap-2">
                                                <Tag className="w-4 h-4" />
                                                Create Event
                                            </span>
                                        ) : (
                                            'Update Event'
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </Tabs>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default EventModal;
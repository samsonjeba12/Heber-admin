import React from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChevronLeft, ChevronRight, Plus, Grid3X3, LayoutGrid, List } from 'lucide-react';

interface CalendarHeaderProps {
    currentDate: Date | string; // Allow both Date and string
    view: "month" | "week" | "day";
    onPrevious: () => void;
    onNext: () => void;
    onToday: () => void;
    onViewChange: (view: "month" | "week" | "day") => void;
    onAddEvent: () => void;
}

const CalendarHeader: React.FC<CalendarHeaderProps> = ({
    currentDate,
    view,
    onPrevious,
    onNext,
    onToday,
    onViewChange,
    onAddEvent,
}) => {
    // Ensure we always have a Date object
    const dateObj = typeof currentDate === 'string' ? new Date(currentDate) : currentDate;

    const formatDate = (date: Date, format: 'month' | 'week' | 'day') => {
        // Add validation to ensure it's a valid Date
        if (!(date instanceof Date) || isNaN(date.getTime())) {
            console.error('Invalid date provided to formatDate:', date);
            return 'Invalid Date';
        }

        switch (format) {
            case 'month':
                return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
            case 'week':
                const startOfWeek = new Date(date);
                startOfWeek.setDate(date.getDate() - date.getDay());
                const endOfWeek = new Date(startOfWeek);
                endOfWeek.setDate(startOfWeek.getDate() + 6);
                return `${startOfWeek.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} - ${endOfWeek.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}`;
            case 'day':
                return date.toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
            default:
                return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
        }
    };

    const handleViewChange = (value: string) => {
        if (value === 'month' || value === 'week' || value === 'day') {
            onViewChange(value);
        }
    };

    return (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 sm:p-6 border-b bg-white/80 backdrop-blur-sm sticky top-0 z-30">
            <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
                <div className="flex items-center gap-1 sm:gap-2">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={onPrevious}
                        className="h-8 w-8 sm:h-9 sm:w-9 border-slate-200 hover:bg-slate-50 transition-colors"
                    >
                        <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={onNext}
                        className="h-8 w-8 sm:h-9 sm:w-9 border-slate-200 hover:bg-slate-50 transition-colors"
                    >
                        <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                </div>

                <h2 className="text-lg sm:text-xl font-bold text-slate-900 min-w-[180px] sm:min-w-[200px] flex-1 sm:flex-none">
                    {formatDate(dateObj, view)}
                </h2>

                <Button
                    variant="outline"
                    onClick={onToday}
                    className="hidden sm:inline-flex border-slate-200 hover:bg-slate-50 text-xs sm:text-sm"
                >
                    Today
                </Button>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <Tabs value={view} onValueChange={handleViewChange} className="w-full sm:w-auto">
                    <TabsList className="grid w-full grid-cols-3 sm:w-auto bg-slate-100 p-1">
                        <TabsTrigger
                            value="month"
                            className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm"
                        >
                            <Grid3X3 className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span className="hidden xs:inline">Month</span>
                        </TabsTrigger>
                        <TabsTrigger
                            value="week"
                            className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm"
                        >
                            <LayoutGrid className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span className="hidden xs:inline">Week</span>
                        </TabsTrigger>
                        <TabsTrigger
                            value="day"
                            className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm"
                        >
                            <List className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span className="hidden xs:inline">Day</span>
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <Button
                    onClick={onAddEvent}
                    className="bg-blue-600 hover:bg-blue-700 shadow-sm hidden sm:flex items-center gap-2 text-sm"
                    size="sm"
                >
                    <Plus className="h-4 w-4" />
                    <span>Add Event</span>
                </Button>
            </div>
        </div>
    );
};

export default CalendarHeader;
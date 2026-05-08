import React, { useMemo } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus } from 'lucide-react';
import type { CalendarEvent } from '@/types/calendar.types';

interface MonthViewProps {
    currentDate: string; // Keep as string
    selectedDate: string | null; // Keep as string
    hoveredDate: string | null;
    events: CalendarEvent[];
    onDateClick: (date: Date) => void;
    onDateHover: (date: string | null) => void;
    onAddEventClick: (date: Date) => void;
    onEventClick: (event: CalendarEvent) => void;
}

const MonthView: React.FC<MonthViewProps> = ({
    currentDate,
    selectedDate,
    hoveredDate,
    events,
    onDateClick,
    onDateHover,
    onAddEventClick,
    onEventClick,
}) => {
    const getEventColor = (type: string) => {
        switch (type) {
            case 'exam': return 'bg-red-50 border-red-200 hover:bg-red-100 text-red-800';
            case 'holiday': return 'bg-green-50 border-green-200 hover:bg-green-100 text-green-800';
            case 'event': return 'bg-blue-50 border-blue-200 hover:bg-blue-100 text-blue-800';
            default: return 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800';
        }
    };

    const getEventIcon = (type: string) => {
        switch (type) {
            case 'exam': return '📝';
            case 'holiday': return '🎉';
            case 'event': return '📅';
            default: return '•';
        }
    };

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(firstDay.getDate() - firstDay.getDay());
        const endDate = new Date(lastDay);
        endDate.setDate(lastDay.getDate() + (6 - lastDay.getDay()));

        const days = [];
        const current = new Date(startDate);

        while (current <= endDate) {
            days.push(new Date(current));
            current.setDate(current.getDate() + 1);
        }

        return days;
    };

    const days = useMemo(() => getDaysInMonth(new Date(currentDate)), [currentDate]);
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const getEventsForDate = (date: Date) => {
        return events.filter(event => {
            const eventDate = new Date(event.startDate);
            return eventDate.toDateString() === date.toDateString();
        });
    };

    const hasHoliday = (date: Date) => {
        return events.some(event => {
            const eventDate = new Date(event.startDate);
            return eventDate.toDateString() === date.toDateString() && event.type === 'holiday';
        });
    };

    const isToday = (date: Date) => {
        return date.toDateString() === new Date().toDateString();
    };

    const isCurrentMonth = (date: Date) => {
        return date.getMonth() === new Date(currentDate).getMonth();
    };

    const isSunday = (date: Date) => {
        return date.getDay() === 0; // 0 is Sunday
    };

    return (
        <div className="p-4 sm:p-6">
            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 mb-2 bg-slate-50 rounded-lg p-2">
                {weekDays.map(day => (
                    <div
                        key={day}
                        className={`p-1 text-center text-xs font-semibold uppercase tracking-wide ${day === 'Sun' ? 'text-red-600' : 'text-slate-600'
                            }`}
                    >
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1">
                {days.map((day, index) => {
                    const dayEvents = getEventsForDate(day);
                    const isSelected = selectedDate && day.toDateString() === new Date(selectedDate).toDateString();
                    const isHovered = hoveredDate && day.toDateString() === new Date(hoveredDate).toDateString();
                    const sunday = isSunday(day);
                    const holidayExists = hasHoliday(day);

                    return (
                        <div
                            key={index}
                            className={`min-h-[80px] rounded-lg p-1 transition-all duration-200 cursor-pointer border group ${isSelected
                                ? 'border-blue-500 bg-blue-50 shadow-sm'
                                : isHovered
                                    ? 'border-slate-300 bg-slate-50'
                                    : sunday
                                        ? 'bg-red-50 border-red-100 hover:bg-red-100'
                                        : 'border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                                } ${!isCurrentMonth(day)
                                    ? sunday
                                        ? 'bg-red-50/50 text-slate-400'
                                        : 'bg-slate-50/30 text-slate-400'
                                    : ''
                                }`}
                            onClick={() => onDateClick(day)}
                            onMouseEnter={() => onDateHover(day.toISOString())}
                            onMouseLeave={() => onDateHover(null)}
                        >
                            {/* ... rest of the MonthView JSX remains the same */}
                            <div className="flex justify-between items-center mb-1">
                                <div className="flex items-center gap-1">
                                    <span
                                        className={`text-xs font-medium w-5 h-5 flex items-center justify-center rounded-full transition-colors ${isToday(day)
                                            ? 'bg-blue-600 text-white shadow-sm'
                                            : sunday
                                                ? 'text-red-600'
                                                : isCurrentMonth(day)
                                                    ? 'text-slate-900'
                                                    : 'text-slate-400'
                                            }`}
                                    >
                                        {day.getDate()}
                                    </span>

                                    {/* Red circle for holidays */}
                                    {holidayExists && (
                                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div>
                                    )}
                                </div>

                                {/* Add Event Button - Shows on hover */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onAddEventClick(day);
                                    }}
                                    className={`transition-all duration-200 w-4 h-4 bg-blue-600 hover:bg-blue-700 rounded flex items-center justify-center ${isHovered || isSelected ? 'opacity-100' : 'opacity-0'
                                        }`}
                                >
                                    <Plus className="w-3 h-3 text-white" />
                                </button>

                                {dayEvents.length > 0 && (
                                    <span className={`text-[10px] px-1 py-0.5 rounded-full min-w-[16px] text-center ${sunday
                                        ? 'bg-red-200 text-red-700'
                                        : 'bg-slate-100 text-slate-500'
                                        }`}>
                                        {dayEvents.length}
                                    </span>
                                )}
                            </div>

                            <ScrollArea className="h-[55px]">
                                <div className="space-y-0.5">
                                    {dayEvents.slice(0, 3).map((event, eventIndex) => (
                                        <div
                                            key={event.id || eventIndex}
                                            className={`text-[10px] p-1 rounded border cursor-pointer hover:shadow-xs transition-all ${getEventColor(event.type)}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onEventClick(event);
                                            }}
                                        >
                                            <div className="flex items-center gap-0.5">
                                                <span className="text-[10px]">{getEventIcon(event.type)}</span>
                                                <span className="font-medium truncate flex-1">{event.title}</span>
                                            </div>
                                            {event.startTime && (
                                                <div className="text-[9px] opacity-75 mt-0.5 flex items-center gap-0.5">
                                                    <span>🕒</span>
                                                    {event.startTime}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    {dayEvents.length > 3 && (
                                        <div className={`text-[10px] px-1 py-0.5 text-center rounded ${sunday
                                            ? 'bg-red-200 text-red-700'
                                            : 'bg-slate-100 text-slate-500'
                                            }`}>
                                            +{dayEvents.length - 3} more
                                        </div>
                                    )}
                                </div>
                            </ScrollArea>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default MonthView;
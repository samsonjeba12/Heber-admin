import React, { useMemo } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Clock, Plus } from 'lucide-react';
import type { CalendarEvent } from '@/types/calendar.types';

interface DayViewProps {
    currentDate: Date;
    events: CalendarEvent[];
    onEventClick: (event: CalendarEvent) => void;
    onDateClick: (date: Date) => void;
    onAddEventClick: (date: Date) => void;
}

const DayView: React.FC<DayViewProps> = ({
    currentDate,
    events,
    onEventClick,
    onDateClick,
    onAddEventClick,
}) => {
    const hours = Array.from({ length: 14 }, (_, i) => i + 7); // 7 AM to 8 PM

    const dayEvents = useMemo(() => {
        return events.filter(event => {
            const eventDate = new Date(event.startDate); // Convert string to Date
            return eventDate.toDateString() === currentDate.toDateString();
        });
    }, [events, currentDate]);

    const getEventColor = (type: string) => {
        switch (type) {
            case 'exam': return 'border-l-red-500 bg-red-50';
            case 'holiday': return 'border-l-green-500 bg-green-50';
            case 'event': return 'border-l-blue-500 bg-blue-50';
            default: return 'border-l-slate-500 bg-slate-50';
        }
    };

    const getEventBadge = (type: string) => {
        switch (type) {
            case 'exam': return { label: 'Exam', variant: 'destructive' as const };
            case 'holiday': return { label: 'Holiday', variant: 'default' as const };
            case 'event': return { label: 'Event', variant: 'default' as const };
            default: return { label: 'Event', variant: 'secondary' as const };
        }
    };

    const getEventsForHour = (hour: number) => {
        return dayEvents.filter(event => {
            if (!event.startTime) return false;
            const eventHour = parseInt(event.startTime.split(':')[0]);
            return eventHour === hour;
        });
    };

    return (
        <div className="p-4 sm:p-6">
            {/* Day header */}
            <div className="flex items-center justify-between mb-4 p-3 bg-slate-50 rounded-lg">
                <div>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                        {currentDate.toLocaleDateString('en-US', { weekday: 'long' })}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">
                        {currentDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                        {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
                    </Badge>
                    <button
                        onClick={() => onAddEventClick(currentDate)}
                        className="w-6 h-6 bg-blue-600 hover:bg-blue-700 rounded flex items-center justify-center"
                    >
                        <Plus className="w-3 h-3 text-white" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                {/* Timeline */}
                <div className="lg:col-span-3">
                    <ScrollArea className="h-[500px]">
                        <div className="space-y-1">
                            {hours.map(hour => {
                                const hourEvents = getEventsForHour(hour);

                                return (
                                    <div key={hour} className="flex group">
                                        {/* Time label */}
                                        <div className="w-12 flex-shrink-0 py-3 pr-2">
                                            <div className="text-right">
                                                <span className="text-xs font-medium text-slate-700">
                                                    {hour > 12 ? `${hour - 12}` : `${hour}`}
                                                    <span className="text-[10px]">{hour >= 12 ? 'PM' : 'AM'}</span>
                                                </span>
                                            </div>
                                        </div>

                                        {/* Time slot */}
                                        <div className="flex-1 border-t border-slate-200 pt-3 min-h-[60px] relative group/slot">
                                            {hourEvents.length > 0 ? (
                                                <div className="space-y-1">
                                                    {hourEvents.map((event, eventIndex) => {
                                                        const badge = getEventBadge(event.type);

                                                        return (
                                                            <div
                                                                key={event.id || eventIndex}
                                                                className={`rounded p-2 border-l-4 cursor-pointer hover:shadow-md transition-all text-sm ${getEventColor(event.type)}`}
                                                                onClick={() => onEventClick(event)}
                                                            >
                                                                <div className="flex items-start justify-between mb-1">
                                                                    <h4 className="font-semibold text-slate-900 text-sm">
                                                                        {event.title}
                                                                    </h4>
                                                                    <Badge variant={badge.variant} className="text-[10px]">
                                                                        {badge.label}
                                                                    </Badge>
                                                                </div>

                                                                <div className="space-y-1 text-xs text-slate-600">
                                                                    {event.startTime && (
                                                                        <div className="flex items-center gap-1">
                                                                            <Clock className="h-3 w-3" />
                                                                            <span>{event.startTime}</span>
                                                                        </div>
                                                                    )}
                                                                    {event.description && (
                                                                        <p className="text-slate-500 line-clamp-1">
                                                                            {event.description}
                                                                        </p>
                                                                    )}
                                                                    {event.remarks && (
                                                                        <p className="text-slate-500 line-clamp-1 italic">
                                                                            📝 {event.remarks}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <div
                                                    className="h-12 border border-dashed border-slate-300 rounded cursor-pointer hover:bg-slate-50 transition-colors flex items-center justify-center relative group/empty"
                                                    onClick={() => {
                                                        const newDate = new Date(currentDate);
                                                        newDate.setHours(hour, 0, 0, 0);
                                                        onDateClick(newDate);
                                                    }}
                                                >
                                                    <span className="text-xs text-slate-400">Click to add event</span>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            const newDate = new Date(currentDate);
                                                            newDate.setHours(hour, 0, 0, 0);
                                                            onAddEventClick(newDate);
                                                        }}
                                                        className="absolute top-1 right-1 opacity-0 group-hover/empty:opacity-100 transition-opacity duration-200 w-4 h-4 bg-blue-600 hover:bg-blue-700 rounded flex items-center justify-center"
                                                    >
                                                        <Plus className="w-3 h-3 text-white" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </ScrollArea>
                </div>

                {/* Sidebar - All Day Events */}
                <div className="lg:col-span-1">
                    <div className="bg-slate-50 rounded-lg p-3 sticky top-4">
                        <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-slate-900 text-sm">All Day Events</h4>
                            <button
                                onClick={() => {
                                    onAddEventClick(currentDate);
                                }}
                                className="w-4 h-4 bg-blue-600 hover:bg-blue-700 rounded flex items-center justify-center"
                            >
                                <Plus className="w-3 h-3 text-white" />
                            </button>
                        </div>
                        <div className="space-y-1">
                            {dayEvents.filter(event => !event.startTime).map((event, index) => (
                                <div
                                    key={event.id || index}
                                    className={`p-2 rounded border-l-4 cursor-pointer hover:shadow-sm transition-shadow text-sm ${getEventColor(event.type)}`}
                                    onClick={() => onEventClick(event)}
                                >
                                    <div className="font-medium text-slate-900">
                                        {event.title}
                                    </div>
                                    <div className="text-xs text-slate-600 mt-0.5">
                                        {getEventBadge(event.type).label}
                                    </div>
                                </div>
                            ))}
                            {dayEvents.filter(event => !event.startTime).length === 0 && (
                                <p className="text-xs text-slate-500 text-center py-3">
                                    No all-day events
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DayView;
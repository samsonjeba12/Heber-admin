import React, { useMemo } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import type { CalendarEvent } from '@/types/calendar.types';

interface WeekViewProps {
    currentDate: Date; // Changed to only accept Date
    events: CalendarEvent[];
    onEventClick: (event: CalendarEvent) => void;
    onDateClick: (date: Date) => void;
    onAddEventClick: (date: Date) => void;
}

const WeekView: React.FC<WeekViewProps> = ({
    currentDate,
    events,
    onEventClick,
    onDateClick,
    onAddEventClick,
}) => {
    const hours = Array.from({ length: 14 }, (_, i) => i + 7); // 7 AM to 8 PM

    const weekDays = useMemo(() => {
        const startOfWeek = new Date(currentDate);
        startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
        return Array.from({ length: 7 }, (_, i) => {
            const date = new Date(startOfWeek);
            date.setDate(startOfWeek.getDate() + i);
            return date;
        });
    }, [currentDate]);

    const getEventsForDate = (date: Date) => {
        return events.filter(event => {
            const eventDate = new Date(event.startDate);
            return eventDate.toDateString() === date.toDateString();
        });
    };

    const getEventColor = (type: string) => {
        switch (type) {
            case 'exam': return 'bg-red-500';
            case 'holiday': return 'bg-green-500';
            case 'event': return 'bg-blue-500';
            default: return 'bg-slate-500';
        }
    };

    const getEventPosition = (event: CalendarEvent) => {
        if (!event.startTime) return { top: '0%', height: '100%' };

        const startHour = parseInt(event.startTime.split(':')[0]);
        const startMinute = parseInt(event.startTime.split(':')[1]);
        const totalMinutes = startHour * 60 + startMinute;

        const top = ((totalMinutes - 420) / 840) * 100; // 7 AM = 420 minutes, 14 hours = 840 minutes
        const height = 'auto';

        return { top: `${Math.max(0, top)}%`, height };
    };

    return (
        <div className="p-4 sm:p-6">
            {/* Week header */}
            <div className="flex border-b border-slate-200 mb-4">
                <div className="w-14 flex-shrink-0" />
                {weekDays.map((day, index) => {
                    const dayEvents = getEventsForDate(day);
                    const isToday = day.toDateString() === new Date().toDateString();

                    return (
                        <div
                            key={index}
                            className="flex-1 p-2 text-center cursor-pointer transition-colors group relative"
                            onClick={() => onDateClick(day)}
                            onMouseEnter={(e) => {
                                // Add hover effect for the entire day column
                                e.currentTarget.classList.add('bg-slate-50');
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.classList.remove('bg-slate-50');
                            }}
                        >
                            <div className={`text-xs font-medium text-slate-600 ${isToday ? 'text-blue-600' : ''}`}>
                                {day.toLocaleDateString('en-US', { weekday: 'short' })}
                            </div>
                            <div
                                className={`text-sm font-bold mt-1 rounded-full w-6 h-6 flex items-center justify-center mx-auto transition-colors ${isToday
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-slate-700 group-hover:bg-slate-100'
                                    }`}
                            >
                                {day.getDate()}
                            </div>

                            {/* Add Event Button for the day */}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onAddEventClick(day);
                                }}
                                className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-4 h-4 bg-blue-600 hover:bg-blue-700 rounded flex items-center justify-center"
                            >
                                <Plus className="w-3 h-3 text-white" />
                            </button>

                            {dayEvents.length > 0 && (
                                <Badge
                                    variant="secondary"
                                    className="mt-1 text-[10px] bg-slate-100 text-slate-600 px-1 py-0 h-4"
                                >
                                    {dayEvents.length}
                                </Badge>
                            )}
                        </div>
                    );
                })}
            </div>

            <ScrollArea className="h-[500px]">
                <div className="flex">
                    {/* Time labels */}
                    <div className="w-14 flex-shrink-0">
                        {hours.map(hour => (
                            <div
                                key={hour}
                                className="h-12 border-b border-slate-100 flex items-start justify-end pr-2 pt-2"
                            >
                                <span className="text-xs text-slate-500 font-medium">
                                    {hour > 12 ? `${hour - 12}` : `${hour}`}
                                    <span className="text-[10px]">{hour >= 12 ? 'PM' : 'AM'}</span>
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Time slots */}
                    <div className="flex-1 grid grid-cols-7 border-l border-slate-200">
                        {weekDays.map((day, dayIndex) => (
                            <div
                                key={dayIndex}
                                className="relative border-r border-slate-200 last:border-r-0 group"
                            >
                                {/* Hour grid */}
                                {hours.map(hour => (
                                    <div
                                        key={hour}
                                        className="h-12 border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors relative group/hour"
                                        onClick={() => {
                                            const newDate = new Date(day);
                                            newDate.setHours(hour, 0, 0, 0);
                                            onDateClick(newDate);
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.classList.add('bg-blue-50');
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.classList.remove('bg-blue-50');
                                        }}
                                    >
                                        {/* Add Event Button for time slot */}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                const newDate = new Date(day);
                                                newDate.setHours(hour, 0, 0, 0);
                                                onAddEventClick(newDate);
                                            }}
                                            className="absolute top-1 right-1 opacity-0 group-hover/hour:opacity-100 transition-opacity duration-200 w-4 h-4 bg-blue-600 hover:bg-blue-700 rounded flex items-center justify-center z-10"
                                        >
                                            <Plus className="w-3 h-3 text-white" />
                                        </button>
                                    </div>
                                ))}

                                {/* Events */}
                                {getEventsForDate(day).map((event, eventIndex) => {
                                    const position = getEventPosition(event);

                                    return (
                                        <div
                                            key={event.id || eventIndex}
                                            className={`absolute left-0.5 right-0.5 rounded p-1.5 text-white cursor-pointer shadow-sm hover:shadow-md transition-shadow text-xs ${getEventColor(event.type)}`}
                                            style={{
                                                top: position.top,
                                                height: position.height,
                                                minHeight: '24px',
                                            }}
                                            onClick={() => onEventClick(event)}
                                        >
                                            <div className="font-medium truncate">
                                                {event.title}
                                            </div>
                                            {event.startTime && (
                                                <div className="text-[10px] opacity-90 mt-0.5">
                                                    {event.startTime}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            </ScrollArea>
        </div>
    );
};

export default WeekView;
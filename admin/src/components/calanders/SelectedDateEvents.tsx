import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Plus, Calendar } from 'lucide-react';
import type { CalendarEvent } from '@/types/calendar.types';

interface SelectedDateEventsProps {
    selectedDate: Date | null; // Changed to only accept Date
    events: CalendarEvent[];
    onEventClick: (event: CalendarEvent) => void;
    onAddEvent: (date: Date) => void;
}

const SelectedDateEvents: React.FC<SelectedDateEventsProps> = ({
    selectedDate,
    events,
    onEventClick,
    onAddEvent,
}) => {
    if (!selectedDate) {
        return (
            <div className="bg-white rounded-xl shadow-lg border h-full p-6 flex flex-col">
                <div className="text-center py-8 flex-1 flex flex-col items-center justify-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Calendar className="h-8 w-8 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">
                        No Date Selected
                    </h3>
                    <p className="text-slate-500 text-sm">
                        Click on a date in the calendar to view events
                    </p>
                </div>
            </div>
        );
    }

    const selectedDateEvents = events.filter(event => {
        const eventDate = new Date(event.startDate);
        return eventDate.toDateString() === selectedDate.toDateString();
    });

    const getEventColor = (type: string) => {
        switch (type) {
            case 'exam': return 'border-l-red-500 bg-red-50';
            case 'holiday': return 'border-l-green-500 bg-green-50';
            case 'event': return 'border-l-blue-500 bg-blue-50';
            default: return 'border-l-slate-500 bg-slate-50';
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

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    return (
        <div className="bg-white rounded-xl shadow-lg border h-full flex flex-col">
            <div className="p-4 sm:p-6 border-b">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-900">
                            {formatDate(selectedDate)}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1">
                            {selectedDateEvents.length} {selectedDateEvents.length === 1 ? 'event' : 'events'} scheduled
                        </p>
                    </div>
                    <Button
                        onClick={() => onAddEvent(selectedDate)}
                        className="bg-blue-600 hover:bg-blue-700 shadow-sm flex-shrink-0 ml-2"
                        size="sm"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Add
                    </Button>
                </div>
            </div>

            <div className="flex-1 p-4 sm:p-6">
                <ScrollArea className="h-full">
                    <div className="space-y-3">
                        {selectedDateEvents.map((event, index) => (
                            <div
                                key={event.id || index}
                                className={`rounded-lg p-4 border-l-4 cursor-pointer hover:shadow-md transition-all ${getEventColor(event.type)}`}
                                onClick={() => onEventClick(event)}
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm">{getEventIcon(event.type)}</span>
                                        <h4 className="font-semibold text-slate-900 text-sm sm:text-base">
                                            {event.title}
                                        </h4>
                                    </div>
                                    <Badge
                                        variant={
                                            event.type === 'exam' ? 'destructive' :
                                                event.type === 'holiday' ? 'default' : 'secondary'
                                        }
                                        className="text-xs"
                                    >
                                        {event.type}
                                    </Badge>
                                </div>

                                <div className="space-y-2 text-sm text-slate-600">
                                    {event.startTime && (
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-3 w-3" />
                                            <span>{event.startTime}</span>
                                        </div>
                                    )}
                                    {event.description && (
                                        <p className="text-slate-500 line-clamp-2">
                                            {event.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}

                        {selectedDateEvents.length === 0 && (
                            <div className="text-center py-8">
                                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <Calendar className="h-6 w-6 text-slate-400" />
                                </div>
                                <p className="text-slate-500 text-sm">No events scheduled for this date</p>
                                <Button
                                    variant="outline"
                                    onClick={() => onAddEvent(selectedDate)}
                                    className="mt-3"
                                    size="sm"
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Schedule an event
                                </Button>
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </div>
        </div>
    );
};

export default SelectedDateEvents;
import type { CalendarEvent } from '@/types/calendar.types';
import React from 'react';
import { Button } from '@/components/ui/button';
import { X, Edit, Trash2, Calendar, Clock } from 'lucide-react';

interface EventDetailsProps {
  event: CalendarEvent;
  onEdit: (event: CalendarEvent) => void;
  onDelete: (eventId: string) => void;
  onClose: () => void;
}

const EventDetails: React.FC<EventDetailsProps> = ({ event, onEdit, onDelete, onClose }) => {
  const formatTime = (time?: string) => {
    if (!time) return 'All day';
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Convert string dates to Date objects
  const startDate = new Date(event.startDate);
  const endDate = new Date(event.endDate);

  const formatDateRange = () => {
    const start = startDate.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });

    if (startDate.toDateString() === endDate.toDateString()) {
      return start;
    }

    const end = endDate.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });

    return `${start} - ${end}`;
  };

  const getTypeLabel = () => {
    if (event.type === 'event') return event.eventType;
    if (event.type === 'holiday') return event.holidayType;
    if (event.type === 'exam') return event.examType;
    return event.type;
  };

  const getTypeColor = () => {
    return event.color || '#3b82f6'; // default blue
  };

  // Close modal when clicking on overlay
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-in fade-in"
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-auto animate-in slide-in-from-bottom-10 duration-300">
        {/* Header */}
        <div
          className="p-6 rounded-t-lg text-white relative"
          style={{ backgroundColor: getTypeColor() }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors rounded-full p-1 hover:bg-white hover:bg-opacity-20"
          >
            <X className="w-5 h-5" />
          </button>

          <h3 className="text-xl font-bold pr-8">{event.title}</h3>

          <div className="flex items-center gap-2 mt-3 text-sm">
            <Calendar className="w-4 h-4" />
            <span>{formatDateRange()}</span>
          </div>

          {!event.allDay && event.startTime && (
            <div className="flex items-center gap-2 mt-2 text-sm">
              <Clock className="w-4 h-4" />
              <span>{formatTime(event.startTime)} {event.endTime && `- ${formatTime(event.endTime)}`}</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <span
              className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium text-white capitalize"
              style={{ backgroundColor: getTypeColor() }}
            >
              {getTypeLabel()}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
              {event.type}
            </span>
          </div>

          {event.description && (
            <div className="mb-6">
              <h4 className="font-medium text-gray-700 mb-3">Description</h4>
              <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded-lg">
                {event.description}
              </p>
            </div>
          )}

          {event.remarks && (
            <div className="mb-6">
              <h4 className="font-medium text-gray-700 mb-3">Remarks</h4>
              <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded-lg italic">
                {event.remarks}
              </p>
            </div>
          )}

          {/* Detailed Information */}
          <div className="space-y-4 text-sm bg-gray-50 p-4 rounded-lg mb-6">
            <div className="flex justify-between items-center">
              <span className="text-gray-500 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Start Date:
              </span>
              <span className="text-gray-800 font-medium text-right">
                {startDate.toLocaleDateString('en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-500 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                End Date:
              </span>
              <span className="text-gray-800 font-medium text-right">
                {endDate.toLocaleDateString('en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-500">Duration:</span>
              <span className="text-gray-800 font-medium">
                {Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1} days
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-500 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Time:
              </span>
              <span className="text-gray-800 font-medium">
                {event.allDay ? 'All Day' : `${formatTime(event.startTime)} - ${formatTime(event.endTime)}`}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <Button
              onClick={() => onEdit(event)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 transition-colors"
              size="sm"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button
              onClick={() => onDelete(event.id)}
              variant="destructive"
              className="flex-1 transition-colors"
              size="sm"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
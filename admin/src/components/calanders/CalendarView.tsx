import React, { useState, useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
  createEvent,
  deleteEvent,
  fetchEvents,
  setCurrentMonth,
  setSelectedDate,
  setView,
  clearSelectedCalendar,
  updateEvent
} from '@/features/events/calendarSlice';
import type { CalendarEvent, AddEventFormData } from '@/types/calendar.types';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus, Calendar as CalendarIcon, School, BookOpen } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import CalendarHeader from '@/components/calanders/CalendarHeader';
import MonthView from '@/components/calanders/MonthView';
import WeekView from '@/components/calanders/WeekView';
import DayView from '@/components/calanders/DayView';
import SelectedDateEvents from '@/components/calanders/SelectedDateEvents';
import EventModal from '@/components/calanders/EventModal';
import EventDetails from '@/components/calanders/EventDetails';

const CalendarView: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    events,
    selectedDate,
    currentMonth,
    view,
    error,
    selectedAcademicCalendar,
    selectedSemester
  } = useAppSelector((state) => state.calendar);

  const [modalOpen, setModalOpen] = useState(false);
  const [eventDetailsOpen, setEventDetailsOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  // Load events when academic calendar is selected
  useEffect(() => {
    if (selectedAcademicCalendar && selectedSemester) {
      dispatch(fetchEvents());
    }
  }, [selectedAcademicCalendar, selectedSemester, dispatch]);

  // Show error toast
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Convert string dates to Date objects for components
  const currentMonthDate = new Date(currentMonth);
  const selectedDateObj = selectedDate ? new Date(selectedDate) : null;

  // Navigation functions
  const goToPrevious = useCallback(() => {
    const newDate = new Date(currentMonth);
    if (view === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (view === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() - 1);
    }
    dispatch(setCurrentMonth(newDate.toISOString()));
  }, [currentMonth, view, dispatch]);

  const goToNext = useCallback(() => {
    const newDate = new Date(currentMonth);
    if (view === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (view === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    dispatch(setCurrentMonth(newDate.toISOString()));
  }, [currentMonth, view, dispatch]);

  const goToToday = useCallback(() => {
    const today = new Date();
    dispatch(setCurrentMonth(today.toISOString()));
    dispatch(setSelectedDate(today.toISOString()));
  }, [dispatch]);

  // Event handlers
  const handleDateClick = useCallback((date: Date) => {
    dispatch(setSelectedDate(date.toISOString()));
  }, [dispatch]);

  const handleAddEventClick = useCallback((date: Date) => {
    dispatch(setSelectedDate(date.toISOString()));
    setModalMode('add');
    setSelectedEvent(null);
    setModalOpen(true);
  }, [dispatch]);

  const handleEventClick = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setEventDetailsOpen(true);
  }, []);

  const handleSaveEvent = useCallback(async (eventData: Omit<CalendarEvent, 'id' | '_id'>) => {
    try {
      const formData: AddEventFormData = {
        ...eventData,
        description: eventData.description || '',
        remarks: eventData.remarks || '',
        type: eventData.type as 'event' | 'holiday' | 'exam',
        eventType: eventData.eventType,
        holidayType: eventData.holidayType,
        examType: eventData.examType,
        startTime: eventData.startTime,
        endTime: eventData.endTime,
        allDay: eventData.allDay,
        color: eventData.color,
        semester: selectedSemester!,
        startDate: eventData.startDate,
        endDate: eventData.endDate,
        title: eventData.title,
      };

      await dispatch(createEvent(formData)).unwrap();
      toast.success('🎉 Event created successfully!');
      setModalOpen(false);
    } catch (error) {
      console.error('Failed to create event:', error);
      toast.error('Failed to create event');
    }
  }, [dispatch, selectedSemester]);

  const handleUpdateEvent = useCallback(async (event: CalendarEvent) => {
    if (!selectedEvent) return;

    try {
      const updateData = {
        ...event,
        description: event.description || '',
        remarks: event.remarks || '',
      };

      await dispatch(updateEvent({
        id: selectedEvent.id,
        eventData: updateData
      })).unwrap();
      toast.success('✅ Event updated successfully!');
      setModalOpen(false);
      setSelectedEvent(null);
    } catch (error) {
      console.error('Failed to update event:', error);
      toast.error('Failed to update event');
    }
  }, [dispatch, selectedEvent]);

  const handleDeleteEvent = useCallback(async (eventId: string) => {
    try {
      await dispatch(deleteEvent(eventId)).unwrap();
      toast.success('🗑️ Event deleted successfully!');
      setEventDetailsOpen(false);
      setSelectedEvent(null);
    } catch (error) {
      console.error('Failed to delete event:', error);
      toast.error('Failed to delete event');
    }
  }, [dispatch]);

  const handleEditEvent = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setModalMode('edit');
    setEventDetailsOpen(false);
    setModalOpen(true);
  }, []);

  const handleBackToSelector = () => {
    dispatch(clearSelectedCalendar());
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedEvent(null);
  };

  const handleEventDetailsClose = () => {
    setEventDetailsOpen(false);
    setSelectedEvent(null);
  };

  // Hover handlers
  const handleDateHover = useCallback((date: string | null) => {
    setHoveredDate(date);
  }, []);

  // Calculate event statistics
  const eventStats = {
    total: events.length,
    exams: events.filter(e => e.type === 'exam').length,
    holidays: events.filter(e => e.type === 'holiday').length,
    events: events.filter(e => e.type === 'event').length,
  };

  if (!selectedAcademicCalendar || !selectedSemester) {
    return null;
  }

  return (
    <div className="min-h-full">
      <div className="max-w-7xl mx-auto p-3 sm:p-4 lg:p-6">
        {/* Enhanced Header Section */}
        <Card className="mb-4 sm:mb-6 border-l-4 border-l-blue-500 shadow-sm">
          <div className="p-4 sm:p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-start gap-3 sm:gap-4 flex-1">
                <Button
                  variant="ghost"
                  onClick={handleBackToSelector}
                  className="flex items-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 h-10 px-3 sm:px-4"
                  size="sm"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">All Calendars</span>
                  <span className="sm:hidden">Back</span>
                </Button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 sm:gap-3 mb-2">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                    </div>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 truncate">
                      {selectedAcademicCalendar.academicYear}
                    </h1>
                    <Badge
                      variant="secondary"
                      className={`text-xs sm:text-sm ${selectedSemester === 'sem_odd'
                        ? 'bg-orange-100 text-orange-800 border-orange-200'
                        : 'bg-green-100 text-green-800 border-green-200'
                        }`}
                    >
                      {selectedSemester === 'sem_odd' ? '📚 Odd Semester' : '🎯 Even Semester'}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm text-slate-600">
                    <div className="flex items-center gap-1">
                      <School className="w-4 h-4" />
                      <span>Academic Calendar</span>
                    </div>
                    <div className="hidden sm:block">•</div>
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4" />
                      <span>{eventStats.total} scheduled items</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                {/* Quick Stats */}
                <div className="flex items-center gap-2 sm:gap-3 order-2 sm:order-1">
                  {eventStats.exams > 0 && (
                    <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">
                      {eventStats.exams} Exams
                    </Badge>
                  )}
                  {eventStats.holidays > 0 && (
                    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
                      {eventStats.holidays} Holidays
                    </Badge>
                  )}
                  {eventStats.events > 0 && (
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                      {eventStats.events} Events
                    </Badge>
                  )}
                </div>

                {/* Add Event Button */}
                <Button
                  onClick={() => handleAddEventClick(selectedDateObj || new Date())}
                  className="bg-blue-600 hover:bg-blue-700 shadow-sm order-1 sm:order-2 h-10 sm:h-11"
                  size="sm"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Add Event</span>
                  <span className="sm:hidden">Add</span>
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Main Calendar Area with Fixed Height */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Calendar Container - Takes 2/3 on large screens */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border overflow-hidden">
            <CalendarHeader
              currentDate={currentMonthDate} // Pass Date object
              view={view}
              onPrevious={goToPrevious}
              onNext={goToNext}
              onToday={goToToday}
              onViewChange={(newView) => dispatch(setView(newView))}
              onAddEvent={() => handleAddEventClick(selectedDateObj || new Date())}
            />

            {/* Calendar Views with Fixed Height */}
            <div className="h-[500px] overflow-auto">
              {view === 'month' && (
                <MonthView
                  currentDate={currentMonth} // Pass string
                  selectedDate={selectedDate} // Pass string
                  hoveredDate={hoveredDate}
                  events={events}
                  onDateClick={handleDateClick}
                  onDateHover={handleDateHover}
                  onAddEventClick={handleAddEventClick}
                  onEventClick={handleEventClick}
                />
              )}

              {view === 'week' && (
                <WeekView
                  currentDate={currentMonthDate} // Pass Date object
                  events={events}
                  onEventClick={handleEventClick}
                  onDateClick={handleDateClick}
                  onAddEventClick={handleAddEventClick}
                />
              )}

              {view === 'day' && (
                <DayView
                  currentDate={selectedDateObj || currentMonthDate} // Pass Date object
                  events={events}
                  onEventClick={handleEventClick}
                  onDateClick={handleDateClick}
                  onAddEventClick={handleAddEventClick}
                />
              )}
            </div>
          </div>

          {/* Selected Date Events Sidebar - Takes 1/3 on large screens */}
          <div className="lg:col-span-1">
            <SelectedDateEvents
              selectedDate={selectedDateObj} // Pass Date object
              events={events}
              onEventClick={handleEventClick}
              onAddEvent={handleAddEventClick}
            />
          </div>
        </div>

        {/* Quick Actions Footer - Mobile Only */}
        <div className="lg:hidden fixed bottom-6 left-1/2 transform -translate-x-1/2 z-10">
          <Button
            onClick={() => handleAddEventClick(selectedDateObj || new Date())}
            className="bg-blue-600 hover:bg-blue-700 shadow-lg rounded-full w-14 h-14 p-0"
            size="icon"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      </div>

      {/* Modals */}
      <EventModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        onSave={handleSaveEvent}
        onUpdate={handleUpdateEvent}
        selectedDate={selectedDateObj} // Pass Date object
        event={selectedEvent}
        mode={modalMode}
        semester={selectedSemester}
        academicYear={selectedAcademicCalendar.academicYear}
      />

      {eventDetailsOpen && selectedEvent && (
        <EventDetails
          event={selectedEvent}
          onEdit={handleEditEvent}
          onDelete={handleDeleteEvent}
          onClose={handleEventDetailsClose}
        />
      )}
    </div>
  );
};

export default CalendarView;
export interface BaseEvent {
    name: string;
    description: string;
    date: string;
    monthName?: string;
}

export interface SingleDayEvent extends BaseEvent {
    endDate?: undefined;
}

export interface MultiDayEvent extends BaseEvent {
    endDate: string;
}

export type CalendarEvent = SingleDayEvent | MultiDayEvent;

export interface Holiday {
    name: string;
    date: string;
    description?: string;
    monthName?: string;
}

export interface DateInfo {
    events: CalendarEvent[];
    holidays: Holiday[];
}
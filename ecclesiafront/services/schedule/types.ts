export interface Schedule {
    id: number;
    churchId: number;
    title: string | null;
    /** 0 = domingo ... 6 = sábado */
    dayOfWeek: number;
    /** AAAA-MM-DD, só nos horários de um dia (não recorrentes) */
    date: string | null;
    /** "HH:MM" */
    startsAt: string;
    endsAt: string | null;
    type: string;
    isRecurring: boolean;
    isActive: boolean;
    additionalInformation: string | null;
}

export type ScheduleList = Schedule[];

export interface AgendaChurch {
    id: number;
    name: string;
    neighborhood: string;
    street: string;
    number: number;
    city: string;
    phone: string;
}

export interface AgendaItem extends Schedule {
    church: AgendaChurch;
}

export enum ScheduleTypeEnum {
    MASS = "mass",
    CONFESSION = "confession",
    ADORATION = "adoration",
    CELEBRATION = "celebration",
    WEDDING = "wedding",
    EVENT = "event",
    CATECHISM = "catechism",
    OFFICE_HOURS = "office_hours",
    OTHER = "other",
    PARTY = "party",
}

export interface CreateSchedulePayload {
    churchId: number;
    dayOfWeek: number;
    startsAt: string;
    endsAt?: string | null;
    type: string;
    title?: string | null;
    additionalInformation?: string | null;
    isActive?: boolean;
    isRecurring?: boolean;
    date?: string;
}

export type UpdateSchedulePayload = Partial<CreateSchedulePayload>;

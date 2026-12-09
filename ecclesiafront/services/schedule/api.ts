import { restClient } from "@/services/restClient";
import type { CreateSchedulePayload, UpdateSchedulePayload } from "./types";

/** Horários de uma paróquia. Sem `isActive`, traz também os ocultos (para o painel). */
export const getSchedules = (
    churchId: number,
    options: { type?: string; isActive?: boolean } = {},
    init?: RequestInit
) => {
    return restClient.public.get("/schedule/find", {
        params: { churchId, type: options.type, isActive: options.isActive },
        ...init,
    });
};

/** Agenda pública: horários ativos de todas as paróquias num dia, em ordem de hora. */
export const getAgenda = (
    params: { date: string; type: string; neighborhood?: string },
    init?: RequestInit
) => {
    return restClient.public.get("/schedule/agenda", { params, ...init });
};

export const createSchedule = (data: CreateSchedulePayload) => {
    return restClient.private.post("/schedule/create", data);
};

export const updateSchedule = (id: number, data: UpdateSchedulePayload) => {
    return restClient.private.patch(`/schedule/update/${id}`, data);
};

export const removeSchedule = (id: number) => {
    return restClient.private.patch(`/schedule/remove/${id}`);
};

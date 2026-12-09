import { restClient } from "@/services/restClient";
import type { CreateChurchPayload, UpdateChurchPayload } from "./types";

export const searchChurches = (
    params: Record<string, string | number | undefined>,
    init?: RequestInit
) => {
    return restClient.public.get("/church/find", { params, ...init });
};

export const getAllNeighborhoods = () => {
    return restClient.public.get("/church/neighborhoods");
};

export const createChurch = (data: CreateChurchPayload) => {
    return restClient.private.post("/church/create", data);
};

export const updateChurch = (id: number, data: UpdateChurchPayload) => {
    return restClient.private.patch(`/church/update/${id}`, data);
};

import { restClient } from "@/services/restClient";
import type { UserRole } from "@/lib/auth";

export const login = (email: string, password: string) => {
    return restClient.public.post("/users/login", { email, password });
};

export const getMe = () => {
    return restClient.private.get("/users/me");
};

export const createUser = (data: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    churchId: number;
}) => {
    return restClient.private.post("/users/create", data);
};

import { isNullOrEmpty } from "@nathanmgalante/n-js-utils";
import { getToken } from "@/lib/auth";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

interface RequestOptions extends Omit<RequestInit, "method" | "body"> {
    params?: Record<string, string | number | boolean | undefined | null>;
    data?: unknown;
}

type RequestInterceptor = (config: RequestInit) => RequestInit;

async function request(
    endpoint: string,
    method: string,
    options: RequestOptions = {},
    interceptor?: RequestInterceptor
): Promise<Response> {
    const { params, data, headers, ...rest } = options;

    const url = new URL(`${BASE_URL}${endpoint}`);

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (!isNullOrEmpty(value)) url.searchParams.append(key, String(value));
        });
    }

    let config: RequestInit = {
        ...rest,
        method,
        headers: {
            "Content-Type": "application/json",
            ...(headers as Record<string, string> | undefined),
        },
        body: data !== undefined ? JSON.stringify(data) : undefined,
    };

    if (interceptor) {
        config = interceptor(config);
    }

    return fetch(url.toString(), config);
}

const getRestClientInstance = (interceptor?: RequestInterceptor) => ({
    get: (endpoint: string, options?: RequestOptions) =>
        request(endpoint, "GET", options, interceptor),

    post: (endpoint: string, data?: unknown, options?: RequestOptions) =>
        request(endpoint, "POST", { ...options, data }, interceptor),

    put: (endpoint: string, data?: unknown, options?: RequestOptions) =>
        request(endpoint, "PUT", { ...options, data }, interceptor),

    patch: (endpoint: string, data?: unknown, options?: RequestOptions) =>
        request(endpoint, "PATCH", { ...options, data }, interceptor),

    delete: (endpoint: string, options?: RequestOptions) =>
        request(endpoint, "DELETE", options, interceptor),
});

export const restClient = {
    /** Rotas abertas (site público). Funciona no servidor e no navegador. */
    public: getRestClientInstance(),
    /** Rotas do painel: manda o token guardado no login (veja lib/auth.ts). */
    private: getRestClientInstance((config) => {
        const token = getToken();
        if (!token) return config;
        return {
            ...config,
            headers: { ...(config.headers as Record<string, string>), Authorization: `Bearer ${token}` },
        };
    }),
};

/** Erro com a mensagem que a API mandou (sempre em português). */
export class ApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

const OFFLINE_MESSAGE =
    "Não foi possível falar com o servidor. Confira a internet e tente de novo.";

/** Junta a mensagem da API ({ message: string | string[] }) numa frase só. */
export async function readApiMessage(response: Response, fallback: string): Promise<string> {
    try {
        const body = (await response.json()) as { message?: unknown };
        const message = body?.message;
        if (Array.isArray(message)) {
            const parts = message
                .filter((m): m is string => typeof m === "string" && m.trim() !== "")
                .map((m) => m.trim().replace(/\.$/, ""));
            if (parts.length) return `${parts.join(". ")}.`;
        }
        if (typeof message === "string" && message.trim()) return message.trim();
    } catch {
        // resposta sem corpo JSON
    }
    return fallback;
}

/**
 * Faz a chamada e devolve o JSON. Se der erro, lança ApiError com a mensagem
 * pronta para mostrar ao usuário.
 */
export async function callApi<T>(
    run: () => Promise<Response>,
    fallback = "Algo deu errado. Tente de novo."
): Promise<T> {
    let response: Response;
    try {
        response = await run();
    } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") throw error;
        throw new ApiError(OFFLINE_MESSAGE, 0);
    }
    if (!response.ok) {
        throw new ApiError(await readApiMessage(response, fallback), response.status);
    }
    const text = await response.text();
    return (text ? JSON.parse(text) : null) as T;
}

export const errorMessage = (error: unknown, fallback = "Algo deu errado. Tente de novo.") =>
    error instanceof Error && error.message ? error.message : fallback;

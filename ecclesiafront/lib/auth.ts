/**
 * Login do painel.
 *
 * O token de acesso que a API devolve em POST /users/login fica guardado no
 * localStorage do navegador, na chave abaixo. Ele vai no cabeçalho
 * "Authorization: Bearer <token>" de toda chamada protegida (veja
 * services/restClient.ts). "Sair" apaga a chave. Se a API responder 401
 * (token vencido ou inválido), o painel também apaga e volta para /login.
 */
const TOKEN_KEY = "ecclesia.token";
export const CHANGE_EVENT = "ecclesia-auth-change";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function clearToken() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // sem localStorage não há o que apagar
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export type UserRole = "admin" | "paroquia";

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  churchId: number | null;
  church: { id: number; name: string } | null;
}

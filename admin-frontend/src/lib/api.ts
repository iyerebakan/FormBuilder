import type { CatalogItem, FormDefinition, LoginResponse, SaveFormPayload, UserAccount, UserGroup } from "../types";
import { authStore } from "./auth";

const API_URL = "http://localhost:5251";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = authStore.getToken();
  const username = authStore.getUsername();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { "X-Auth-Token": token } : {}),
    ...(username ? { "X-Auth-User": username } : {}),
    ...(init?.headers ?? {})
  };
  const response = await fetch(`${API_URL}${path}`, {
    headers,
    ...init
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "API istegi basarisiz oldu.");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  getEnvironment: () => request<{ machineName: string }>("/api/environment"),
  login: (username: string, password: string) =>
    request<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password })
    }),
  getAdminForms: () => request<FormDefinition[]>("/api/admin/forms"),
  getUsers: () => request<UserAccount[]>("/api/admin/users"),
  createUser: (payload: { username: string; password: string; displayName: string }) =>
    request<UserAccount>("/api/admin/users", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  getGroups: () => request<UserGroup[]>("/api/admin/groups"),
  createGroup: (payload: { name: string; description: string; memberUsernames: string[] }) =>
    request<UserGroup>("/api/admin/groups", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateGroup: (id: string, payload: { name: string; description: string; memberUsernames: string[] }) =>
    request<UserGroup>(`/api/admin/groups/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  getCatalog: () => request<CatalogItem[]>("/api/component-catalog"),
  createForm: (payload: SaveFormPayload) =>
    request<FormDefinition>("/api/admin/forms", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateForm: (id: string, payload: SaveFormPayload) =>
    request<FormDefinition>(`/api/admin/forms/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  deleteForm: (id: string) =>
    request<void>(`/api/admin/forms/${id}`, {
      method: "DELETE"
    })
};

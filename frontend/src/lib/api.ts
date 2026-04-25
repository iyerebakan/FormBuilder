import type {
  CatalogItem,
  FormDefinition,
  FormSubmission,
  FormSummary,
  LoginResponse,
  SaveFormPayload,
  SaveSubmissionPayload
} from "../types";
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
  getAdminForm: (id: string) => request<FormDefinition>(`/api/admin/forms/${id}`),
  getCatalog: () => request<CatalogItem[]>("/api/component-catalog"),
  getFormMenu: () => request<FormSummary[]>("/api/forms"),
  getPublicForm: (slug: string) => request<FormDefinition>(`/api/forms/${slug}`),
  getSubmissions: (slug: string) => request<FormSubmission[]>(`/api/forms/${slug}/submissions`),
  createSubmission: (slug: string, payload: SaveSubmissionPayload) =>
    request<FormSubmission>(`/api/forms/${slug}/submissions`, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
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

import type { Client, Company, InquiryInput, Project, Service } from "./types";

const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "";

export class ApiError extends Error {
  constructor(message: string, public status: number, public fields: Record<string, string[]> = {}) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    ...init,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fields = typeof body === "object" && body ? (body as Record<string, string[]>) : {};
    const detail = (body as { detail?: string }).detail;
    throw new ApiError(detail ?? `Request failed (${res.status})`, res.status, fields);
  }
  return body as T;
}

export const api = {
  company: () => request<Company>("/company/"),
  services: () => request<Service[]>("/services/"),
  projects: () => request<Project[]>("/projects/"),
  clients: () => request<Client[]>("/clients/"),
  sendInquiry: (input: InquiryInput) =>
    request<{ detail: string }>("/inquiries/", {
      method: "POST",
      body: JSON.stringify({ ...input, service: input.service || null }),
    }),
};

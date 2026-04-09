import { getApiUrlSync } from "./api-config";

export async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${getApiUrlSync()}${path}`);
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export async function apiPost<T = Record<string, never>>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${getApiUrlSync()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export async function apiPut<T = Record<string, never>>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${getApiUrlSync()}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

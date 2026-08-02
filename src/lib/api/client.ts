"use client";

// Client-side fetcher for the mirror proxies. Mirrors the legacy $api service:
// unwraps the {code, message, data} envelope, rejects with the message string
// (localized, possibly HTML) when code !== 1.

export async function apiFetch<T = unknown>(path: string): Promise<T> {
  const res = await fetch(path, { headers: { accept: "application/json" } });
  const body = (await res.json()) as { code: number; message: string; data: T };
  if (body.code !== 1) throw new Error(body.message);
  return body.data;
}

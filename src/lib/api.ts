import { useEffect, useState } from "react";
import type { FormEvent } from "react";
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
export async function api<T>(
  url: string,
  body?: object,
  csrf?: string,
  method = "POST",
): Promise<T> {
  const response = await fetch("/api/" + url, {
    method: body ? method : "GET",
    cache: "no-store",
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      ...(body
        ? { "Content-Type": "application/json", "X-CSRF-TOKEN": csrf || "" }
        : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json().catch(() => null);
  if (!response.ok || !json) {
    if (response.status === 401 || response.status === 419) {
      window.location.replace("/login?expired=1");
    }
    const message =
      response.status >= 500
        ? "SmartBank is unavailable. Try again shortly."
        : json?.message;
    throw new ApiError(
      message || "Unable to load this page. Please try again.",
      response.status,
    );
  }
  return json;
}
export function useLoad<T>(path: string): {
  data?: T;
  error?: string;
  refreshing?: boolean;
} {
  const [state, set] = useState<{ path: string; data?: T; error?: string }>();
  useEffect(() => {
    let active = true;
    api<T>(path)
      .then((data) => {
        if (active) set({ data, path });
      })
      .catch((error) => {
        if (active) set({ error: error.message, path });
      });
    return () => {
      active = false;
    };
  }, [path]);
  return state?.path === path ? state : { data: state?.data, refreshing: true };
}
export function fields(e: FormEvent<HTMLFormElement>) {
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<
    string,
    string
  >;
}

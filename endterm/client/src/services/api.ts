import { useStore } from "@/store/use-store";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface Options {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
}

export async function request<T>(path: string, options: Options = {}): Promise<T> {
  const { token, logout } = useStore.getState();

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method: options.method ?? "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    const message = navigator.onLine
      ? "Сервер недоступен. Попробуйте позже."
      : "Нет подключения к интернету";
    throw new ApiError(message, 0);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token) logout();

    const message = Array.isArray(data?.message) ? data.message.join(". ") : data?.message;
    throw new ApiError(message ?? `Ошибка ${response.status}`, response.status);
  }

  return data;
}

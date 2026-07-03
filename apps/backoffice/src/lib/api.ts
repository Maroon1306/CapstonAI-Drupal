import { env } from "./env";
import { getCurrentToken, signOut } from "./auth";

interface BackendResponse<T> {
  status: string;
  message: string;
  data?: T;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

async function request<T>(
  method: HttpMethod,
  path: string,
  body?: unknown,
): Promise<T> {
  const url = `${env.apiUrl.replace(/\/$/, "")}${path}`;
  const headers: Record<string, string> = {};
  const token = getCurrentToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401) {
    signOut();
    throw new ApiError(401, "Unauthorized");
  }

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const payload = (await response.json()) as { message?: string };
      if (payload?.message) detail = payload.message;
    } catch {
      // ignore parse errors
    }
    throw new ApiError(response.status, detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const json = (await response.json()) as BackendResponse<T> | T;

  if (
    json !== null
    && typeof json === "object"
    && "status" in json
    && "message" in json
  ) {
    const envelope = json as BackendResponse<T>;
    if (envelope.status !== "success") {
      throw new ApiError(response.status, envelope.message || "Request failed");
    }
    return envelope.data as T;
  }

  return json as T;
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};

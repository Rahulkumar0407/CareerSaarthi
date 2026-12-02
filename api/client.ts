// api/client.ts
// Typed fetch wrapper. All requests are same-origin in the monolith; the env
// value is kept as an explicit override for deployments that split the API out.

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL !== undefined
    ? process.env.NEXT_PUBLIC_API_BASE_URL
    : process.env.NODE_ENV === "development"
      ? "http://localhost:4000"
      : "";

const isBrowser = () => typeof window !== "undefined";

export interface ApiRequestError extends Error {
  status?: number;
}

export const getUserId = (): string => {
  if (!isBrowser()) return "demo_user";
  const userStr = localStorage.getItem("careersaarthi_user");
  if (userStr) {
    try {
      const user = JSON.parse(userStr) as { userId?: string; id?: string };
      return user.userId || user.id || "demo_user";
    } catch {
      return localStorage.getItem("careersaarthi_user_id") || "demo_user";
    }
  }
  return localStorage.getItem("careersaarthi_user_id") || "demo_user";
};

export const getToken = (): string | null =>
  isBrowser() ? localStorage.getItem("careersaarthi_token") : null;

const authHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
};

function handleUnauthorized(response: Response): void {
  if (response.status === 401 && typeof window !== "undefined") {
    localStorage.removeItem("careersaarthi_token");
    localStorage.removeItem("careersaarthi_user");
    localStorage.removeItem("careersaarthi_user_id");
    if (window.location.pathname !== "/signin") {
      window.location.replace("/signin");
    }
  }
}

async function parseError(response: Response, fallback: string): Promise<never> {
  handleUnauthorized(response);
  const err = (await response.json().catch(() => ({}))) as {
    message?: string;
    error?: string;
  };
  const error: ApiRequestError = new Error(err.message || err.error || fallback);
  error.status = response.status;
  throw error;
}

export const api = {
  get: async <T = unknown>(path: string): Promise<T> => {
    const response = await fetch(`${BASE_URL}${path}`, { headers: authHeaders() });
    if (!response.ok) await parseError(response, "API request failed");
    return response.json() as Promise<T>;
  },

  post: async <T = unknown>(path: string, body?: unknown): Promise<T> => {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body ?? {}),
    });
    if (!response.ok) await parseError(response, "API request failed");
    return response.json() as Promise<T>;
  },

  put: async <T = unknown>(path: string, body?: unknown): Promise<T> => {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(body ?? {}),
    });
    if (!response.ok) await parseError(response, "API request failed");
    return response.json() as Promise<T>;
  },

  delete: async <T = unknown>(path: string): Promise<T> => {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (!response.ok) await parseError(response, "API request failed");
    return response.json() as Promise<T>;
  },

  upload: async <T = unknown>(path: string, formData: FormData): Promise<T> => {
    const headers: Record<string, string> = {};
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers,
      body: formData,
    });
    if (!response.ok) await parseError(response, "Upload failed");
    return response.json() as Promise<T>;
  },
};

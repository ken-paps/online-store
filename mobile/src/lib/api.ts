const RAW_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://192.168.1.3:8000/api/v1';
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

let activeToken: string | null = null;

export function setApiToken(token: string | null) {
  activeToken = token;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (activeToken) {
    headers.Authorization = `Bearer ${activeToken}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  let body: any = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const firstFieldError = body?.errors
      ? Object.values(body.errors as Record<string, string[]>)[0]?.[0]
      : undefined;
    const message = firstFieldError || body?.message || `Request failed (${response.status})`;
    throw new ApiError(message, response.status, body?.errors);
  }

  return body as T;
}

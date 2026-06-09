export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8000';
export const WS_URL = (import.meta.env.VITE_WS_URL as string | undefined) ?? 'ws://localhost:8000/websocket/';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  query?: Record<string, string | number | undefined | null>;
}

const buildUrl = (path: string, query?: RequestOptions['query']): string => {
  const url = new URL(`${API_BASE_URL}/api${path}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
};

export const apiGet = async <T>(path: string, options?: RequestOptions): Promise<T> => {
  const response = await fetch(buildUrl(path, options?.query));

  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw new ApiError(response.status, detail?.detail ?? response.statusText);
  }

  return response.json() as Promise<T>;
};

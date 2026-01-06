export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public originalError?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getBaseUrl(): string {
  const envUrl = import.meta.env.BACKEND_API_URL;
  const baseUrl = envUrl ? `${envUrl}/api` : "http://localhost:3001/api";
  return baseUrl;
}

function extractErrorMessage(errorData: any): string | null {
  if (errorData.message) {
    return errorData.message;
  }

  if (errorData.error) {
    if (typeof errorData.error === "object" && errorData.error?.message) {
      return errorData.error.message;
    }

    if (typeof errorData.error === "string") {
      return errorData.error;
    }
  }

  return null;
}

export async function fetcher<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${getBaseUrl()}${endpoint}`;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

      try {
        const errorData = await response.json();
        const extractedMessage = extractErrorMessage(errorData);
        if (extractedMessage) {
          errorMessage = extractedMessage;
        }
      } catch {}

      throw new ApiError(errorMessage, response.status);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const data = await response.json();
    return data as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError("An unexpected error occurred", undefined, error);
  }
}

export async function get<T>(endpoint: string): Promise<T> {
  return fetcher<T>(endpoint, {
    method: "GET",
  });
}

export async function post<T>(endpoint: string, body?: unknown): Promise<T> {
  return fetcher<T>(endpoint, {
    method: "POST",
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function del<T = void>(endpoint: string): Promise<T> {
  return fetcher<T>(endpoint, {
    method: "DELETE",
  });
}

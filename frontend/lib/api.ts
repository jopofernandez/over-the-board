const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5099";

type ErrorResponse = {
  message?: string;
  code?: string;
};

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "API_ERROR") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const defaultMessagesByStatus: Record<number, string> = {
  400: "Please review the form data and try again.",
  401: "You need to sign in before continuing.",
  403: "You do not have permission to do this action.",
  404: "The requested resource was not found.",
  429: "Too many requests. Please wait a moment and retry.",
  500: "Server error. Please try again in a few seconds."
};

async function parseJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

function fallbackMessageForStatus(status: number): string {
  return defaultMessagesByStatus[status] ?? "Unexpected API error.";
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {})
      },
      credentials: "include",
      cache: "no-store"
    });

    const json = (await parseJson(response)) as ErrorResponse;
    if (!response.ok) {
      throw new ApiError(json.message ?? fallbackMessageForStatus(response.status), response.status, json.code ?? "API_ERROR");
    }

    return json as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError("Network error. Check your connection and try again.", 0, "NETWORK_ERROR");
  }
}

export function getErrorMessage(error: unknown, fallback = "Unexpected error."): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

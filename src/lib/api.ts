import {
  ApiClientError,
  type ApiErrorEnvelope,
  type MembersResponse,
  type RecommendationResponse,
} from "./types";

const DEFAULT_API_BASE_URL = "http://localhost:8080";

export function getApiBaseUrl(): string {
  const configured = import.meta.env.PUBLIC_API_BASE_URL;
  if (typeof configured === "string" && configured.trim().length > 0) {
    return configured.trim().replace(/\/+$/, "");
  }
  return DEFAULT_API_BASE_URL;
}

async function requestJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    const pageOrigin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    throw new ApiClientError(
      "BACKEND_UNREACHABLE",
      `Could not reach the recommendation API at ${baseUrl}. Make sure the backend server is running and CORS allows ${pageOrigin}.`,
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const envelope = body as Partial<ApiErrorEnvelope> | null;
    if (envelope?.error?.code && envelope?.error?.message) {
      throw new ApiClientError(
        envelope.error.code,
        envelope.error.message,
        response.status,
        envelope.error.details,
      );
    }
    throw new ApiClientError(
      "HTTP_ERROR",
      `The backend returned HTTP ${response.status}.`,
      response.status,
    );
  }

  if (body === null) {
    throw new ApiClientError(
      "INVALID_RESPONSE",
      "The backend returned an empty or invalid JSON response.",
      response.status,
    );
  }

  return body as T;
}

export function fetchMembers(signal?: AbortSignal): Promise<MembersResponse> {
  return requestJson<MembersResponse>("/api/members", signal);
}

export function fetchRecommendation(
  accountId: string,
  signal?: AbortSignal,
): Promise<RecommendationResponse> {
  const query = new URLSearchParams({ accountId });
  return requestJson<RecommendationResponse>(
    `/api/recommendation?${query.toString()}`,
    signal,
  );
}

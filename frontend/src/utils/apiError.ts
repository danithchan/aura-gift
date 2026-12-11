import axios from "axios";

interface ApiErrorResponse {
  message?: unknown;
}

export const getApiErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return fallback;
  }

  const message = error.response?.data?.message;
  return typeof message === "string" && message.trim()
    ? message
    : fallback;
};

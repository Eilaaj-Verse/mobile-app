import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { BACKEND_BASE_URL } from "@/lib/backend-url";

declare const __DEV__: boolean;

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

interface MakeRequestConfig {
  url: string;
  method?: HttpMethod;
  body?: Record<string, any> | null;
  token?: string | null;
}

export const makeRequest = async <T>({
  url,
  method = 'GET',
  body = null,
  token,
}: MakeRequestConfig): Promise<T> => {
  try {
    // Remove any trailing slash from the base URL and ensure the path starts with one slash
    const baseRaw = String(BACKEND_BASE_URL || "").trim();
    if (!baseRaw) {
      throw new Error(
        "Backend URL is not configured. Set EXPO_PUBLIC_BACKEND_URL (e.g. http://<your-ip>:8080/).",
      );
    }
    const base = baseRaw.replace(/\/+$/, '');
    const path = url.replace(/^\/+/, '');
    const fullUrl = `${base}/${path}`;

    // Only set the Authorization header if a token is provided
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config: AxiosRequestConfig = {
      method: method.toUpperCase() as HttpMethod,
      url: fullUrl,
      data: body || undefined,
      headers,
      // Prevent indefinite hangs (common on mobile when the backend is unreachable).
      timeout: (() => {
        const raw = process.env.EXPO_PUBLIC_HTTP_TIMEOUT_MS;
        const ms = raw != null ? Number(raw) : 15_000;
        return Number.isFinite(ms) && ms > 0 ? ms : 15_000;
      })(),
    };

    const response: AxiosResponse<T> = await axios(config);
    return response.data;
  } catch (error) {
    // Keep this quiet by default to avoid noisy yellow-box warnings in React Native.
    // Enable verbose HTTP logs via: `EXPO_PUBLIC_HTTP_DEBUG=true`
    const httpDebug =
      __DEV__ && String(process.env.EXPO_PUBLIC_HTTP_DEBUG || "").toLowerCase() === "true";
    if (httpDebug) {
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      const code = axios.isAxiosError(error) ? (error as any)?.code : undefined;
      console.warn(
        `HTTP ${method} ${url} failed${status ? ` (${status})` : ""}${code ? ` [${code}]` : ""}`,
      );
    }

    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const data: any = error.response?.data;
      const message =
        (typeof data?.message === "string" && data.message) ||
        (typeof data?.error?.message === "string" && data.error.message) ||
        undefined;
      if (status != null) {
        (error as any).status = status;
      }
      if (message) {
        (error as any).userMessage = message;
      }
    }
    // Attach useful info for UI-level diagnostics (without spamming logs by default).
    try {
      (error as any).backendBaseUrl = BACKEND_BASE_URL;
    } catch {
      // ignore
    }
    throw error;
  }
};

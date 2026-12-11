/**
 * Server-side client for calling the internal `backend` Express service
 * via Vercel's `BACKEND_URL` service binding (injected at runtime in functions).
 */
export function getBackendBaseUrl(): string | null {
  if (process.env.BACKEND_URL) {
    return process.env.BACKEND_URL;
  }
  if (process.env.NODE_ENV === "development") {
    return "http://localhost:5000";
  }
  return null;
}

export async function fetchBackend(path: string, init: RequestInit = {}): Promise<Response> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) {
    throw new Error("BACKEND_URL service binding is not configured");
  }

  const target = new URL(path.startsWith("/") ? path.slice(1) : path, baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`);
  return fetch(target, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
}

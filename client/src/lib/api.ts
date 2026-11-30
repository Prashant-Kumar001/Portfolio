const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";

export class ApiRequestError extends Error {
  status: number;
  fieldErrors?: Record<string, string[]>;

  constructor(
    status: number,
    message: string,
    fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/** Turns any error into a message that's safe to show the user. */
export function errorMessage(
  err: unknown,
  fallback = "Something went wrong. Check your connection and try again.",
) {
  if (err instanceof ApiRequestError) {
    const first = err.fieldErrors && Object.entries(err.fieldErrors)[0];
    return first ? `${first[0]}: ${first[1][0]}` : err.message;
  }
  return fallback;
}

// A random ID that lives only in this browser. It lets the server count one like per browser
// without cookies, accounts or IP addresses.
let memoryId: string | null = null;
const makeId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Array.from({ length: 4 }, () =>
        Math.random().toString(36).slice(2, 10).padEnd(8, "0"),
      ).join("-");

function getVisitorId() {
  try {
    let id = localStorage.getItem("visitor_id");
    if (!id) {
      id = makeId();
      localStorage.setItem("visitor_id", id);
    }
    return id;
  } catch {
    return (memoryId ??= makeId()); // storage blocked (private mode): lasts until the tab closes
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const isForm = options.body instanceof FormData;

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      // For FormData the browser must set the multipart boundary itself
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      "X-Requested-With": "portfolio-client", // required by the API's CSRF guard
      "X-Visitor-Id": getVisitorId(),
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      data.message ?? "Request failed",
      data.errors,
    );
  }
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
  upload: <T>(path: string, form: FormData) =>
    request<T>(path, { method: "POST", body: form }),
};

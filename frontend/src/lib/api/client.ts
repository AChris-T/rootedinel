import axios, { AxiosError } from "axios";

/** `status` is 0 when the server couldn't be reached. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** A sentence to show when something fails. */
export const problem = (error: unknown) =>
  error instanceof ApiError ? error.message : "Something went wrong. Please try again.";

/**
 * Every request to the backend goes through here. The address is this site's own
 * /api, which next.config.ts forwards to BACKEND_URL, so the login cookie is
 * sent by itself and the backend's address never reaches the browser.
 */
export const api = axios.create({
  baseURL: "/api",
  // Free servers can take about a minute to wake up.
  timeout: 75_000,
});

let onLoggedOut = () => {};
/** Runs when the backend says the login is missing or has expired. */
export const whenLoggedOut = (action: () => void) => {
  onLoggedOut = action;
};

/** Turns every failure into an ApiError with a message fit to show. */
api.interceptors.response.use(undefined, (error: AxiosError<{ message?: unknown }>) => {
  const { response, config } = error;
  if (!response) {
    throw new ApiError(0, "Couldn't reach the server. Check your internet connection and try again.");
  }
  const { status, data } = response;
  if (status === 401 && config?.url !== "/admin/login") onLoggedOut();
  // Other 5xx answers are faults, whose details mean nothing to a reader.
  const readable = status < 500 || status === 502 || status === 503;
  const message = readable && typeof data?.message === "string" ? data.message : "The server had a problem. Please try again in a minute.";
  throw new ApiError(status, message);
});

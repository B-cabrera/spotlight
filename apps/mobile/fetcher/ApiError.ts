export class ApiError extends Error {
  constructor(
    readonly status: number, // 0 = never reached the server
    message: string,
    readonly validationErrors: string[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const SESSION_EXPIRED_MESSAGE = 'Your session expired. Please log in again.';

const FALLBACK_MESSAGES: Record<number, string> = {
  401: SESSION_EXPIRED_MESSAGE,
  403: "You don't have access to that.",
  404: "We couldn't find that.",
  429: 'Too many requests. Please try again soon.',
};

/** fetch, but a network failure becomes an ApiError instead of a raw TypeError. */
export async function request(url: string, init: RequestInit) {
  try {
    return await fetch(url, init);
  } catch {
    throw new ApiError(0, "Can't reach Spotlight. Check your connection.");
  }
}

export async function toApiError(response: Response): Promise<ApiError> {
  const { status } = response;
  const body = await readJsonOrNull(response);

  if (status === 400 && isValidationBody(body)) {
    return new ApiError(
      status,
      `Invalid input: ${body.validationErrors.join(', ')}`,
      body.validationErrors,
    );
  }

  // 500 bodies can carry raw database errors, so users never see them
  if (status >= 500) {
    return new ApiError(status, 'Something went wrong on our end. Please try again.');
  }

  if (typeof body === 'string' && body) {
    return new ApiError(status, body);
  }

  return new ApiError(
    status,
    FALLBACK_MESSAGES[status] ?? 'Something went wrong. Please try again.',
  );
}

async function readJsonOrNull(response: Response): Promise<unknown> {
  try {
    return JSON.parse(await response.text());
  } catch {
    return null; // empty, HTML or otherwise not JSON
  }
}

function isValidationBody(body: unknown): body is { validationErrors: string[] } {
  return (
    typeof body === 'object' &&
    body !== null &&
    Array.isArray((body as { validationErrors?: unknown }).validationErrors)
  );
}

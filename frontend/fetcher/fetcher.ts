import { SpotlightBadRequest } from './common';
import { clearTokens, retrieveToken, saveTokens, SessionTokens } from './tokenService';

const BASE_URL = 'http://localhost:8080/api';

type FetcherOptions = Omit<RequestInit, 'body'> & {
  /** Send the access token, and refresh the session once if it has expired. Default true. */
  authenticated?: boolean;
};

/**
 * Calls the Spotlight API. Authenticated requests send only the short-lived access token. When it
 * has expired (401), the session is refreshed once and the request is retried once.
 */
export async function fetcher<Request, Response>(
  relativeUrl: string,
  options: FetcherOptions = {},
  body?: Request,
): Promise<Response> {
  const { authenticated = true, ...init } = options;

  const send = async () => {
    const accessToken = authenticated ? await retrieveToken('access') : null;
    const response = await fetch(`${BASE_URL}${relativeUrl}`, {
      ...init,
      headers: buildHeaders(init.headers, accessToken),
      body: body ? JSON.stringify(body) : undefined,
    });
    return { response, sentToken: accessToken };
  };

  const first = await send();
  let response = first.response;

  if (authenticated && response.status === 401) {
    // if another request already refreshed after this one was sent, just retry with the new token
    if ((await retrieveToken('access')) === first.sentToken) {
      await refreshSessionOnce();
    }
    ({ response } = await send());
  }

  if (!response.ok) {
    await processFailedRequest(response);
  }

  // e.g. logout replies 204 with no body
  if (response.status === 204) return undefined as Response;

  return (await response.json()) as Response;
}

let sessionExpiredHandler: (() => void) | null = null;

/** Lets the auth provider sign out when the session can no longer be refreshed. */
export function setSessionExpiredHandler(handler: (() => void) | null) {
  sessionExpiredHandler = handler;
}

function buildHeaders(extra: HeadersInit | undefined, accessToken: string | null) {
  const headers = new Headers(extra);
  headers.set('Content-Type', 'application/json');

  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  return headers;
}

let refreshInFlight: Promise<void> | null = null;

/**
 * Many requests can fail with 401 at once when the access token expires. They all wait for the same
 * refresh instead of each spending the refresh token, which Supabase rotates on every use.
 */
function refreshSessionOnce() {
  refreshInFlight ??= refreshSession().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function refreshSession() {
  const refreshToken = await retrieveToken('refresh');

  if (!refreshToken) {
    throw new Error('Unauthorized');
  }

  const response = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (response.status === 401) {
    // the session is gone for good; anything else (e.g. 502) keeps the tokens so a retry can work
    await clearTokens();
    sessionExpiredHandler?.();
    throw new Error('Your session expired. Please log in again.');
  }

  if (!response.ok) {
    await processFailedRequest(response);
  }

  await saveTokens((await response.json()) as SessionTokens);
}

const processFailedRequest = async (response: Response) => {
  let errorMessage;

  switch (response.status) {
    case 400: {
      // Bad Request, backend sends validation errors back
      const error = (await response.json()) as SpotlightBadRequest;
      errorMessage = `Invalid input: ${error.validationErrors.join(', ')}`;
      break;
    }
    case 401: // Unauthorized, user is not authenticated
      errorMessage = 'Unauthorized';
      break;
    default: // server message should indicate what went wrong
      errorMessage = await response.json();
      break;
  }
  throw new Error(errorMessage);
};

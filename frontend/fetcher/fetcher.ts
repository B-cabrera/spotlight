import { SpotlightBadRequest } from './common';
import { retrieveToken, saveToken } from './tokenService';

const BASE_URL = 'http://localhost:8080/api';

export async function fetcher<Request, Response>(
  relativeUrl: string,
  options: Omit<RequestInit, 'body'>,
  body?: Request,
): Promise<Response> {
  const headers = new Headers({
    'Content-Type': 'application/json',
    ...options.headers,
  });
  const accessToken = await retrieveToken('access');
  const refreshToken = await retrieveToken('refresh');

  if (accessToken) {
    headers.append('Spotlight-Access', accessToken);
  }

  if (refreshToken) {
    headers.append('Spotlight-Refresh', refreshToken);
  }

  const response = await fetch(`${BASE_URL}${relativeUrl}`, {
    ...options,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    await processFailedRequest(response);
  }

  // save auth tokens if set headers are found
  if (response.headers.has('Set-Spotlight-Access')) {
    saveToken('access', response.headers.get('Set-Spotlight-Access')!);
  }

  if (response.headers.has('Set-Spotlight-Refresh')) {
    saveToken('refresh', response.headers.get('Set-Spotlight-Refresh')!);
  }

  return (await response.json()) as Response;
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

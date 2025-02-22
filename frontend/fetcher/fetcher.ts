import { SpotlightBadRequest } from './common';

const BASE_URL = 'http://localhost:8080/api';

export async function fetcher<Request, Response>(
  relativeUrl: string,
  options: Omit<RequestInit, 'body'>,
  body?: Request
): Promise<Response> {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${relativeUrl}`, {
    ...options,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    await processFailedRequest(response);
  }

  return (await response.json()) as Response;
}

const processFailedRequest = async (response: Response) => {
  let errorMessage;

  switch (response.status) {
    case 400: // Bad Request, backend sends validation errors back
      const error = (await response.json()) as SpotlightBadRequest;
      errorMessage = `Invalid input: ${error.validationErrors.join(', ')}`;
      break;
    case 401: // Unauthorized, user is not authenticated
      errorMessage = 'Unauthorized';
      break;
    default: // server message should indicate what went wrong
      errorMessage = await response.json();
      break;
  }
  throw new Error(errorMessage);
};

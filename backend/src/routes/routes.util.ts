import e from 'express';
import { MatchFunction } from 'path-to-regexp';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS' | 'HEAD';

export function matchExactRoute(req: e.Request, routeToMatch: string, methodToMatch: HttpMethod) {
  return req.path === routeToMatch && req.method === methodToMatch;
}

export function matchParametizedRoute(
  req: e.Request,
  matcher: MatchFunction<Partial<Record<string, string | string[]>>>,
  methodToMatch: HttpMethod,
) {
  return matcher(req.path) !== false && req.method === methodToMatch;
}

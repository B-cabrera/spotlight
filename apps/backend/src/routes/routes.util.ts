import e from 'express';
import { MatchFunction } from 'path-to-regexp';

type HttpMethod = 'get' | 'post' | 'put' | 'delete' | 'patch' | 'options' | 'head';

export function matchExactRoute(req: e.Request, routeToMatch: string, methodToMatch: HttpMethod) {
  return req.path === routeToMatch && req.method.toLowerCase() === methodToMatch;
}

export function matchParametizedRoute(
  req: e.Request,
  matcher: MatchFunction<Partial<Record<string, string | string[]>>>,
  methodToMatch: HttpMethod,
) {
  return matcher(req.path) !== false && req.method.toLowerCase() === methodToMatch;
}

import { Request, RequestHandler } from 'express';
import { ErrorResponse } from '@spotlight/contracts';

/** `res.json` only accepts `ResBody` or an error body. Use `never` for routes that reply 204. */
export type ApiHandler<ResBody, ReqBody = unknown> = RequestHandler<
  Request['params'],
  ResBody | ErrorResponse,
  ReqBody
>;

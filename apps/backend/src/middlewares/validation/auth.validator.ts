import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { LoggerFactory } from '../../../logger.ts';
import { matchExactRoute } from '../../routes/routes.util.ts';
import {
  loginSchema,
  refreshSessionSchema,
  signUpSchema,
  verifyOTPSchema,
} from '../../../../../validation/auth.schema.ts';
import { ValidationError } from '../../../../../validation/common.ts';
import { AuthRoutesDefinitions } from '../../routes/routes';

const LOGGER = LoggerFactory.get('auth.validator.ts');

export const validateAuthData: RequestHandler = (req, res, next) => {
  try {
    switch (true) {
      case matchExactRoute(
        req,
        AuthRoutesDefinitions.SIGNUP.route,
        AuthRoutesDefinitions.SIGNUP.httpMethod,
      ):
        // controllers read the parsed body, so unknown fields never reach them
        req.body = signUpSchema.parse(req.body);
        break;
      case matchExactRoute(
        req,
        AuthRoutesDefinitions.VERIFY.route,
        AuthRoutesDefinitions.VERIFY.httpMethod,
      ):
        req.body = verifyOTPSchema.parse(req.body);
        break;
      case matchExactRoute(
        req,
        AuthRoutesDefinitions.LOGIN.route,
        AuthRoutesDefinitions.LOGIN.httpMethod,
      ):
        req.body = loginSchema.parse(req.body);
        break;
      case matchExactRoute(
        req,
        AuthRoutesDefinitions.REFRESH.route,
        AuthRoutesDefinitions.REFRESH.httpMethod,
      ):
        req.body = refreshSessionSchema.parse(req.body);
        break;
    }

    next();
  } catch (error) {
    if (error instanceof ValidationError) {
      const validationErrors = [...new Set([...error.errors.map((err) => err.message)])]; // hacky way to avoid duplicate error messages
      res.status(StatusCodes.BAD_REQUEST).json({ validationErrors });
      return;
    }

    LOGGER.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json();
  }
};

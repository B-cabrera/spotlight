import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { LoggerFactory } from '../../../logger.ts';
import { AuthRoutes } from '../../routes/routes.ts';
import { matchExactRoute } from '../../routes/routes.util.ts';
import { loginSchema, signUpSchema, verifyOTPSchema } from '../../../../validation/auth.schema.ts';
import { ValidationError } from '../../../../validation/common.ts';

const LOGGER = LoggerFactory.get('auth.validator.ts');

export const validateAuthData: RequestHandler = (req, res, next) => {
  try {
    switch (true) {
      case matchExactRoute(req, AuthRoutes.SIGNUP, 'POST'):
        signUpSchema.parse(req.body);
        break;
      case matchExactRoute(req, AuthRoutes.VERIFY, 'POST'):
        verifyOTPSchema.parse(req.body);
        break;
      case matchExactRoute(req, AuthRoutes.LOGIN, 'POST'):
        loginSchema.parse(req.body);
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

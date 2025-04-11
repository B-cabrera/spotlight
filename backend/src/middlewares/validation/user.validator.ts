import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { LoggerFactory } from '../../../logger.ts';
import { completeProfileSchema } from '../../../../validation/user.schema.ts';
import { matchParametizedRoute } from '../../routes/routes.util.ts';
import { match } from 'path-to-regexp';
import { UserRoutes } from '../../routes/routes.ts';
import { ValidationError } from '../../../../validation/common';
import { uuidSchema } from '../../../../validation/auth.schema';

const LOGGER = LoggerFactory.get('user.validator.ts');

export const validateUserRouteData: RequestHandler = (req, res, next) => {
  try {
    switch (true) {
      case matchParametizedRoute(req, match(UserRoutes.COMPLETE_PROFILE), 'PUT'):
        uuidSchema.parse(req.params.id);
        completeProfileSchema.parse(req.body);
        break;
      case matchParametizedRoute(req, match(UserRoutes.GET_PROFILE), 'GET'):
      case matchParametizedRoute(req, match(UserRoutes.GET_GENRE_PREFERENCES), 'GET'):
        uuidSchema.parse(req.params.id);
        break;
    }

    next();
  } catch (error) {
    if (error instanceof ValidationError) {
      const validationErrors = [...new Set([...error.errors.map((err) => err.message)])];
      res.status(StatusCodes.BAD_REQUEST).json({ validationErrors });
      return;
    }

    LOGGER.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json();
  }
};

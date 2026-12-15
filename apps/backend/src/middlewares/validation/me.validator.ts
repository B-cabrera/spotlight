import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { LoggerFactory } from '../../../logger.ts';
import { completeProfileSchema, editProfileSchema } from '../../../../../validation/user.schema.ts';
import { matchExactRoute } from '../../routes/routes.util.ts';
import { ValidationError } from '../../../../../validation/common';
import { MeRoutesDefinitions } from '../../routes/routes';

const LOGGER = LoggerFactory.get('me.validator.ts');

export const validateMeRouteData: RequestHandler = (req, res, next) => {
  try {
    switch (true) {
      case matchExactRoute(
        req,
        MeRoutesDefinitions.COMPLETE_PROFILE.route,
        MeRoutesDefinitions.COMPLETE_PROFILE.httpMethod,
      ):
        // controllers read the parsed body, so unknown fields never reach them
        req.body = completeProfileSchema.parse(req.body);
        break;
      case matchExactRoute(
        req,
        MeRoutesDefinitions.EDIT_PROFILE.route,
        MeRoutesDefinitions.EDIT_PROFILE.httpMethod,
      ):
        req.body = editProfileSchema.parse(req.body);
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

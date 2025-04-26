import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { LoggerFactory } from '../../../logger.ts';
import { completeProfileSchema, editProfileSchema } from '../../../../validation/user.schema.ts';
import { matchParametizedRoute } from '../../routes/routes.util.ts';
import { match } from 'path-to-regexp';
import { ValidationError } from '../../../../validation/common';
import { uuidSchema } from '../../../../validation/auth.schema';
import { UserRoutesDefinitions } from '../../routes/routes';

const LOGGER = LoggerFactory.get('user.validator.ts');

export const validateUserRouteData: RequestHandler = (req, res, next) => {
  try {
    switch (true) {
      case matchParametizedRoute(
        req,
        match(UserRoutesDefinitions.COMPLETE_PROFILE.route),
        UserRoutesDefinitions.COMPLETE_PROFILE.httpMethod,
      ):
        uuidSchema.parse(req.params.id);
        completeProfileSchema.parse(req.body);
        break;
      case matchParametizedRoute(
        req,
        match(UserRoutesDefinitions.GET_PROFILE.route),
        UserRoutesDefinitions.GET_PROFILE.httpMethod,
      ):
      case matchParametizedRoute(
        req,
        match(UserRoutesDefinitions.GET_GENRE_PREFERENCES.route),
        UserRoutesDefinitions.GET_GENRE_PREFERENCES.httpMethod,
      ):
        uuidSchema.parse(req.params.id);
        break;
      case matchParametizedRoute(
        req,
        match(UserRoutesDefinitions.EDIT_PROFILE.route),
        UserRoutesDefinitions.EDIT_PROFILE.httpMethod,
      ):
        uuidSchema.parse(req.params.id);
        editProfileSchema.parse(req.body);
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

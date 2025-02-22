import { RequestHandler } from 'express';
import { z, ZodError } from 'zod';
import { StatusCodes } from 'http-status-codes';
import { LoggerFactory } from '../../../logger.ts';
import { matchParametizedRoute } from '../../routes/routes.util.ts';
import { match } from 'path-to-regexp';
import { UserRoutes } from '../../routes/routes.ts';

const LOGGER = LoggerFactory.get('user.validator.ts');

const uuidSchema = z.string().uuid();
export const completeProfileSchema = z.object({
  username: z
    .string({
      invalid_type_error: 'Username must be a string.',
      required_error: 'Username is required.',
    })
    .min(3, 'Username must be longer than 3 characters and shorter than 30')
    .max(30, 'Username must be longer than 3 characters and shorter than 30'),
  genrePreferences: z
    .array(
      z
        .string({
          invalid_type_error: 'Genre preferences must be an array of strings.',
        })
        .min(1)
        .max(20),
      {
        invalid_type_error: 'Genre preferences must be an array of strings.',
        required_error: 'Genre preferences are required.',
      },
    )
    .nonempty('Genre preferences should not be empty'), // not validating values here, will happen using db lookup table
  bio: z
    .string({
      invalid_type_error: 'Bio must be a string.',
    })
    .max(100, 'Bio must be no longer than 100 characters.')
    .optional(),
  city: z
    .string({
      invalid_type_error: 'City must be a string.',
      required_error: 'City is required.',
    })
    .regex(/^[a-zA-Z\u0080-\u024F]+(?:([ \-']|(\. ))[a-zA-Z\u0080-\u024F]+)*$/, 'Invalid city.'), // regex just validating city name
});
export type CompleteProfileRequest = z.infer<typeof completeProfileSchema>;

export const validateUserRouteData: RequestHandler = (req, res, next) => {
  try {
    switch (true) {
      case matchParametizedRoute(req, match(UserRoutes.COMPLETE_PROFILE), 'PUT'):
        uuidSchema.parse(req.params.id);
        completeProfileSchema.parse(req.body);
        break;
    }

    next();
  } catch (error) {
    if (error instanceof ZodError) {
      const validationErrors = [...new Set([...error.errors.map((err) => err.message)])];
      res.status(StatusCodes.BAD_REQUEST).json({ validationErrors });
      return;
    }

    LOGGER.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json();
  }
};

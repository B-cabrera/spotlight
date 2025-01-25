import { RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import { isValidPhoneNumber } from 'libphonenumber-js';
import { z, ZodError } from 'zod';
import { AuthRoutes } from '../../../routes/routes.ts';
import { LoggerFactory } from '../../../../logger.ts';

const LOGGER = LoggerFactory.get('auth.validator.ts');

export const signUpSchema = z.object({
  phoneNumber: z
    .string({
      required_error: 'Phone number is required',
      invalid_type_error: 'Phone number must be a string',
    })
    .refine((number) => isValidPhoneNumber(`+${number}`), { message: 'Invalid phone number.' }),
});
export type SignUpRequest = z.infer<typeof signUpSchema>;

export const verifyOTPSchema = signUpSchema.extend({
  code: z
    .string({
      required_error: 'Verification code is required.',
      invalid_type_error: 'Verification code must be a string.',
    })
    .regex(/^\d{6}$/, 'Invalid Code.'),
});
export type VerifyOTPRequest = z.infer<typeof verifyOTPSchema>;

export const loginSchema = signUpSchema;
export type LoginRequest = z.infer<typeof loginSchema>;

export const validateAuthData: RequestHandler = (req, res, next) => {
  try {
    switch (req.path) {
      case AuthRoutes.SIGNUP:
        signUpSchema.parse(req.body);
        break;
      case AuthRoutes.VERIFY:
        verifyOTPSchema.parse(req.body);
        break;
      case AuthRoutes.LOGIN:
        loginSchema.parse(req.body);
        break;
    }

    next();
  } catch (error) {
    if (error instanceof ZodError) {
      const validationErrors = [...new Set([...error.errors.map((err) => err.message)])]; // hacky way to avoid duplicate error messages
      res.status(StatusCodes.BAD_REQUEST).send({ validationErrors });
      return;
    }

    LOGGER.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send();
  }
};

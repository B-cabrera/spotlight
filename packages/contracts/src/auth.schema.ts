import z from 'zod';
import { isValidPhoneNumber } from 'libphonenumber-js';

export const uuidSchema = z.string().uuid();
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

export const refreshSessionSchema = z.object({
  refreshToken: z
    .string({
      required_error: 'Refresh token is required.',
      invalid_type_error: 'Refresh token must be a string.',
    })
    .min(1, 'Refresh token is required.'),
});
export type RefreshSessionRequest = z.infer<typeof refreshSessionSchema>;

/** Returned by `/auth/verify` and `/auth/refresh`. */
export type SessionResponse = {
  userId: string;
  accessToken: string;
  refreshToken: string;
};

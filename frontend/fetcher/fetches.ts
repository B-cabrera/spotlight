import { fetcher } from './fetcher';
import { SignUpRequest } from '../../validation/auth.schema';

export const signUpWithPhoneNumber = async (phoneNumber: string) =>
  fetcher<SignUpRequest, {}>(
    '/auth/signup',
    {
      method: 'POST',
    },
    { phoneNumber }
  );

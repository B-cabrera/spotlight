import { signUpSchema } from '@spotlight/contracts';

const US_NUMBER_LENGTH = 10;

/** Keeps the 10 digits of a US number, dropping a pasted +1 country code. */
export function toNationalDigits(text: string) {
  const digits = text.replace(/\D/g, '');
  const national =
    digits.length > US_NUMBER_LENGTH && digits.startsWith('1') ? digits.slice(1) : digits;
  return national.slice(0, US_NUMBER_LENGTH);
}

/** 5551234567 → 555-123-4567, formatting as the user types. */
export function formatNationalDigits(digits: string) {
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

/** The number in the API's format: country code and digits, no "+". */
export const toApiPhoneNumber = (digits: string) => `1${digits}`;

export const fromApiPhoneNumber = (phoneNumber: string) => phoneNumber.replace(/^1/, '');

export const isCompletePhoneNumber = (digits: string) => digits.length === US_NUMBER_LENGTH;

export const isValidPhoneNumber = (digits: string) =>
  signUpSchema.safeParse({ phoneNumber: toApiPhoneNumber(digits) }).success;

import {
  formatNationalDigits,
  fromApiPhoneNumber,
  isValidPhoneNumber,
  toApiPhoneNumber,
  toNationalDigits,
} from '../phoneNumber';

describe('phoneNumber', () => {
  it.each([
    ['', ''],
    ['555', '555'],
    ['5551', '555-1'],
    ['555123', '555-123'],
    ['5551234', '555-123-4'],
    ['5551234567', '555-123-4567'],
  ])('formats %p as %p', (digits, formatted) => {
    expect(formatNationalDigits(digits)).toBe(formatted);
  });

  it('keeps only the 10 national digits', () => {
    expect(toNationalDigits('555-123-4567')).toBe('5551234567');
    expect(toNationalDigits('+1 (555) 123-4567')).toBe('5551234567');
    expect(toNationalDigits('55512345678')).toBe('5551234567');
  });

  it('converts to and from the API format', () => {
    expect(toApiPhoneNumber('5551234567')).toBe('15551234567');
    expect(fromApiPhoneNumber('15551234567')).toBe('5551234567');
    expect(fromApiPhoneNumber('')).toBe('');
  });

  it('validates with the shared contract', () => {
    expect(isValidPhoneNumber('2025550123')).toBe(true);
    expect(isValidPhoneNumber('0000000000')).toBe(false);
    expect(isValidPhoneNumber('202555')).toBe(false);
  });
});

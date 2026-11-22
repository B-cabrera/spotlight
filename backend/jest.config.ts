/**
 * For a detailed explanation regarding each configuration property, visit:
 * https://jestjs.io/docs/configuration
 */

import type { Config } from 'jest';

const config: Config = {
  clearMocks: true,
  resetMocks: true,
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageProvider: 'v8',
  coverageThreshold: undefined, // will set later...
  coverageReporters: ['html', 'json', 'text'],
  setupFiles: ['<rootDir>/tst/setup-env.ts'],
  testMatch: ['<rootDir>/tst/**/*.test.ts'],
  preset: 'ts-jest',
  collectCoverageFrom: [
    '<rootDir>/src/**',
    '!<rootDir>/src/db/**',
    '!<rootDir>/src/routes/**',
    '!<rootDir>/src/repos/**', // will test db queries with integ tests, not unit tests
    '!<rootDir>/src/util/SpotlightError.ts',
    '!<rootDir>/src/util/bucket.constants.ts',
    '!<rootDir>/src/middlewares/auth/protected.ts',
  ],
};

export default config;

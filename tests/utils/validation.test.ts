import { describe, it, expect } from 'vitest';
import {
  isValidUuid,
  isValidEmail,
  isValidPositiveNumber,
  isValidPositiveDecimal,
  isEmpty,
} from '../../src/utils/validation';

describe('validation utils', () => {
  describe('isValidUuid', () => {
    it('accepts a valid UUID', () => {
      expect(isValidUuid('123e4567-e89b-12d3-a456-426614174000')).toBe(true);
    });

    it('accepts an uppercase UUID', () => {
      expect(isValidUuid('123E4567-E89B-12D3-A456-426614174000')).toBe(true);
    });

    it('rejects a UUID without dashes', () => {
      expect(isValidUuid('123e4567e89b12d3a456426614174000')).toBe(false);
    });

    it('rejects a UUID with non-hex characters', () => {
      expect(isValidUuid('zzze4567-e89b-12d3-a456-426614174000')).toBe(false);
    });

    it('rejects an empty string', () => {
      expect(isValidUuid('')).toBe(false);
    });
  });

  describe('isValidEmail', () => {
    it('accepts a standard email', () => {
      expect(isValidEmail('student@iteso.mx')).toBe(true);
    });

    it('accepts an email with a subdomain', () => {
      expect(isValidEmail('user@mail.example.com')).toBe(true);
    });

    it('rejects an email without @', () => {
      expect(isValidEmail('student.iteso.mx')).toBe(false);
    });

    it('rejects an email without a domain', () => {
      expect(isValidEmail('student@')).toBe(false);
    });

    it('rejects an email without a dot in the domain', () => {
      expect(isValidEmail('student@iteso')).toBe(false);
    });

    it('rejects an email containing spaces', () => {
      expect(isValidEmail('student @iteso.mx')).toBe(false);
    });
  });

  describe('isValidPositiveNumber', () => {
    it('accepts a positive integer', () => {
      expect(isValidPositiveNumber(5)).toBe(true);
    });

    it('rejects zero', () => {
      expect(isValidPositiveNumber(0)).toBe(false);
    });

    it('rejects a negative integer', () => {
      expect(isValidPositiveNumber(-3)).toBe(false);
    });

    it('rejects a decimal', () => {
      expect(isValidPositiveNumber(1.5)).toBe(false);
    });

    it('rejects NaN and Infinity', () => {
      expect(isValidPositiveNumber(Number.NaN)).toBe(false);
      expect(isValidPositiveNumber(Number.POSITIVE_INFINITY)).toBe(false);
    });
  });

  describe('isValidPositiveDecimal', () => {
    it('accepts a positive decimal', () => {
      expect(isValidPositiveDecimal(1.5)).toBe(true);
    });

    it('accepts a positive integer', () => {
      expect(isValidPositiveDecimal(3)).toBe(true);
    });

    it('rejects zero', () => {
      expect(isValidPositiveDecimal(0)).toBe(false);
    });

    it('rejects a negative decimal', () => {
      expect(isValidPositiveDecimal(-0.1)).toBe(false);
    });

    it('rejects NaN and Infinity', () => {
      expect(isValidPositiveDecimal(Number.NaN)).toBe(false);
      expect(isValidPositiveDecimal(Number.POSITIVE_INFINITY)).toBe(false);
    });
  });

  describe('isEmpty', () => {
    it('treats null and undefined as empty', () => {
      expect(isEmpty(null)).toBe(true);
      expect(isEmpty(undefined)).toBe(true);
    });

    it('treats blank and whitespace-only strings as empty', () => {
      expect(isEmpty('')).toBe(true);
      expect(isEmpty('   ')).toBe(true);
    });

    it('treats empty arrays and objects as empty', () => {
      expect(isEmpty([])).toBe(true);
      expect(isEmpty({})).toBe(true);
    });

    it('treats non-empty strings, arrays and objects as not empty', () => {
      expect(isEmpty('hello')).toBe(false);
      expect(isEmpty([0])).toBe(false);
      expect(isEmpty({ id: 1 })).toBe(false);
    });

    it('treats numbers and booleans as not empty', () => {
      expect(isEmpty(0)).toBe(false);
      expect(isEmpty(false)).toBe(false);
    });
  });
});

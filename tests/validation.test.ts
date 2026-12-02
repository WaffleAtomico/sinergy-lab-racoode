import { describe, it, expect } from 'vitest';
import { isInstitutionalEmail } from '../src/utils/validation';

describe('isInstitutionalEmail', () => {
  it('accepts @iteso.mx addresses', () => {
    expect(isInstitutionalEmail('oscar.penilla@iteso.mx')).toBe(true);
    expect(isInstitutionalEmail('openilla@iteso.mx')).toBe(true);
    expect(isInstitutionalEmail('OSCAR.PENILLA@ITESO.MX')).toBe(true);
  });

  it('rejects other domains', () => {
    expect(isInstitutionalEmail('oscar.penilla@iteso.com')).toBe(false);
    expect(isInstitutionalEmail('oscar@gmail.com')).toBe(false);
    expect(isInstitutionalEmail('oscar.penilla')).toBe(false);
    expect(isInstitutionalEmail('@iteso.mx')).toBe(false);
  });
});

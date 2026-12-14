import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_FORM_DATA,
  formatFullName,
  formatInternationalPhone,
  getPasswordStrength,
  sanitizePhoneInput,
  sanitizeSchoolIdInput,
  validateField,
  validateRegistrationForm,
  type RegistrationFormData,
} from './validation';

function makeValidForm(overrides: Partial<RegistrationFormData> = {}): RegistrationFormData {
  return {
    ...INITIAL_FORM_DATA,
    schoolId: '240123',
    surname: 'Dela Cruz',
    givenName: 'Juan',
    middleInitial: 'M',
    suffix: 'Jr.',
    email: 'juan.delacruz@lnu.edu.ph',
    countryCode: '+63',
    countryIso: 'PH',
    contactNumber: '9171234567',
    password: 'Password123!',
    confirmPassword: 'Password123!',
    ...overrides,
  };
}

test('default form uses +63 (Philippines) and fails validation when empty', () => {
  assert.equal(INITIAL_FORM_DATA.countryCode, '+63');
  const errors = validateRegistrationForm(INITIAL_FORM_DATA);
  assert.ok(errors.schoolId);
  assert.ok(errors.surname);
  assert.ok(errors.givenName);
  assert.ok(errors.email);
  assert.ok(errors.contactNumber);
  assert.ok(errors.password);
  assert.ok(errors.confirmPassword);
  assert.equal(errors.middleInitial, undefined);
  assert.equal(errors.suffix, undefined);
});

test('validates complete registration form with zero errors', () => {
  const valid = makeValidForm();
  const errors = validateRegistrationForm(valid);
  assert.deepEqual(errors, {});
});

test('validates email format properly', () => {
  const bad = makeValidForm({ email: 'not-an-email' });
  assert.ok(validateField('email', bad));

  const good = makeValidForm({ email: 'student@lnu.edu.ph' });
  assert.equal(validateField('email', good), undefined);
});

test('validates Philippine +63 contact numbers (10 digits or 11 with leading 0)', () => {
  assert.equal(
    validateField('contactNumber', makeValidForm({ contactNumber: '917 123 4567' })),
    undefined
  );
  assert.equal(
    validateField('contactNumber', makeValidForm({ contactNumber: '09171234567' })),
    undefined
  );
  assert.ok(
    validateField('contactNumber', makeValidForm({ contactNumber: '91712' }))
  );
});

test('validates non-PH international contact numbers', () => {
  assert.equal(
    validateField(
      'contactNumber',
      makeValidForm({ countryCode: '+1', countryIso: 'US', contactNumber: '2025550148' })
    ),
    undefined
  );
  assert.ok(
    validateField(
      'contactNumber',
      makeValidForm({ countryCode: '+1', countryIso: 'US', contactNumber: '12345' })
    )
  );
});

test('detects password mismatch and strength levels', () => {
  const mismatch = makeValidForm({ confirmPassword: 'Different123' });
  assert.equal(validateField('confirmPassword', mismatch), 'Passwords do not match.');

  assert.equal(getPasswordStrength('').label, 'Empty');
  assert.equal(getPasswordStrength('abc').label, 'Weak');
  assert.equal(getPasswordStrength('abcdefgh').label, 'Fair');
  assert.equal(getPasswordStrength('abcdefg1').label, 'Good');
  assert.equal(getPasswordStrength('Abcdefg1!').label, 'Strong');
});

test('formats full name and international phone cleanly', () => {
  const data = makeValidForm({
    surname: 'Santos',
    givenName: 'Maria',
    middleInitial: 'L',
    suffix: 'III',
    contactNumber: '09171234567',
  });
  assert.equal(formatFullName(data), 'Maria L. Santos, III');
  assert.equal(formatInternationalPhone('+63', '09171234567'), '+63 917 123 4567');
  assert.equal(sanitizePhoneInput('917-123 abc'), '917-123 ');
});

test('validates 6-digit School ID and sanitizes non-numeric input', () => {
  assert.ok(validateField('schoolId', makeValidForm({ schoolId: '' })));
  assert.ok(validateField('schoolId', makeValidForm({ schoolId: '12345' })));
  assert.ok(validateField('schoolId', makeValidForm({ schoolId: '1234567' })));
  assert.ok(validateField('schoolId', makeValidForm({ schoolId: '24A123' })));
  assert.equal(validateField('schoolId', makeValidForm({ schoolId: '240123' })), undefined);
  assert.equal(sanitizeSchoolIdInput('24-01a2399'), '240123');
});

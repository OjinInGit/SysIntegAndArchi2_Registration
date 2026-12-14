export interface RegistrationFormData {
  schoolId: string;
  surname: string;
  givenName: string;
  middleInitial: string;
  suffix: string;
  email: string;
  countryCode: string;
  countryIso: string;
  contactNumber: string;
  password: string;
  confirmPassword: string;
}

export type FormFieldName = keyof RegistrationFormData;

export type FormErrors = Partial<Record<FormFieldName, string>>;

export interface PasswordStrengthResult {
  score: number; // 0 to 4
  label: 'Empty' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasLetter: boolean;
    hasNumber: boolean;
    hasUpperOrSymbol: boolean;
  };
}

export const INITIAL_FORM_DATA: RegistrationFormData = {
  schoolId: '',
  surname: '',
  givenName: '',
  middleInitial: '',
  suffix: '',
  email: '',
  countryCode: '+63',
  countryIso: 'PH',
  contactNumber: '',
  password: '',
  confirmPassword: '',
};

const NAME_PATTERN = /^[\p{L}\s.'-]+$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SCHOOL_ID_PATTERN = /^\d{6}$/;

export function sanitizeSchoolIdInput(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 6);
}

export function sanitizePhoneInput(raw: string): string {
  return raw.replace(/[^\d\s-]/g, '');
}

export function extractDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export function getPasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasUpperOrSymbol: /[A-Z]/.test(password) && /[^a-zA-Z0-9]/.test(password),
  };

  if (!password) {
    return { score: 0, label: 'Empty', checks };
  }

  let score = 0;
  if (checks.minLength) score += 1;
  if (checks.hasLetter) score += 1;
  if (checks.hasNumber) score += 1;
  if (checks.hasUpperOrSymbol) score += 1;

  const labels: Record<number, PasswordStrengthResult['label']> = {
    0: 'Weak',
    1: 'Weak',
    2: 'Fair',
    3: 'Good',
    4: 'Strong',
  };

  return { score, label: labels[score], checks };
}

export function validateField(
  field: FormFieldName,
  data: RegistrationFormData
): string | undefined {
  switch (field) {
    case 'schoolId': {
      const value = data.schoolId.trim();
      if (!value) return 'School ID is required.';
      if (!SCHOOL_ID_PATTERN.test(value)) {
        return 'School ID must be exactly 6 numbers (e.g. 240123).';
      }
      return undefined;
    }

    case 'surname': {
      const value = data.surname.trim();
      if (!value) return 'Surname is required.';
      if (!NAME_PATTERN.test(value)) {
        return 'Surname may only contain letters, spaces, hyphens, or apostrophes.';
      }
      return undefined;
    }

    case 'givenName': {
      const value = data.givenName.trim();
      if (!value) return 'Given name is required.';
      if (!NAME_PATTERN.test(value)) {
        return 'Given name may only contain letters, spaces, hyphens, or apostrophes.';
      }
      return undefined;
    }

    case 'middleInitial': {
      const value = data.middleInitial.trim();
      if (!value) return undefined; // Optional
      if (value.length > 5) {
        return 'Middle initial should be 5 characters or fewer (e.g. M. or A).';
      }
      if (!NAME_PATTERN.test(value)) {
        return 'Middle initial may only contain letters and periods.';
      }
      return undefined;
    }

    case 'suffix': {
      const value = data.suffix.trim();
      if (!value) return undefined; // Optional
      if (value.length > 10) {
        return 'Suffix should be 10 characters or fewer (e.g. Jr., III).';
      }
      if (!/^[a-zA-Z0-9.\s-]+$/.test(value)) {
        return 'Please enter a valid suffix (e.g. Jr., Sr., III).';
      }
      return undefined;
    }

    case 'email': {
      const value = data.email.trim();
      if (!value) return 'Email address is required.';
      if (!isValidEmail(value)) {
        return 'Enter a valid email address (for example, youremail@email.com).';
      }
      return undefined;
    }

    case 'contactNumber': {
      const digits = extractDigits(data.contactNumber);
      if (!digits) return 'Contact number is required.';
      if (data.countryCode === '+63') {
        const normalized = digits.startsWith('0') ? digits.slice(1) : digits;
        if (normalized.length !== 10) {
          return 'For +63 (Philippines), enter 10 digits (e.g. 917 123 4567).';
        }
      } else if (digits.length < 7 || digits.length > 15) {
        return 'Contact number must be between 7 and 15 digits.';
      }
      return undefined;
    }

    case 'password': {
      if (!data.password) return 'Password is required.';
      if (data.password.length < 8) {
        return 'Password must be at least 8 characters long.';
      }
      if (!/[a-zA-Z]/.test(data.password) || !/\d/.test(data.password)) {
        return 'Password must include at least one letter and one number.';
      }
      return undefined;
    }

    case 'confirmPassword': {
      if (!data.confirmPassword) return 'Please confirm your password.';
      if (data.confirmPassword !== data.password) {
        return 'Passwords do not match.';
      }
      return undefined;
    }

    default:
      return undefined;
  }
}

export function validateRegistrationForm(data: RegistrationFormData): FormErrors {
  const fields: FormFieldName[] = [
    'schoolId',
    'surname',
    'givenName',
    'middleInitial',
    'suffix',
    'email',
    'contactNumber',
    'password',
    'confirmPassword',
  ];

  const errors: FormErrors = {};
  for (const field of fields) {
    const err = validateField(field, data);
    if (err) {
      errors[field] = err;
    }
  }
  return errors;
}

export function formatMiddleInitial(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return trimmed.endsWith('.') ? trimmed : `${trimmed}.`;
}

export function formatFullName(data: Pick<RegistrationFormData, 'surname' | 'givenName' | 'middleInitial' | 'suffix'>): string {
  const given = data.givenName.trim();
  const mi = formatMiddleInitial(data.middleInitial);
  const surname = data.surname.trim();
  const suffix = data.suffix.trim();

  const firstParts = [given, mi].filter(Boolean).join(' ');
  const main = [firstParts, surname].filter(Boolean).join(' ');
  return suffix ? `${main}, ${suffix}` : main;
}

export function formatInternationalPhone(countryCode: string, contactNumber: string): string {
  const digits = extractDigits(contactNumber);
  if (countryCode === '+63') {
    const normalized = digits.startsWith('0') && digits.length === 11 ? digits.slice(1) : digits;
    if (normalized.length === 10) {
      return `${countryCode} ${normalized.slice(0, 3)} ${normalized.slice(3, 6)} ${normalized.slice(6)}`;
    }
    return `${countryCode} ${normalized}`.trim();
  }
  return `${countryCode} ${digits}`.trim();
}

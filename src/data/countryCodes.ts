export interface CountryCallingCode {
  iso: string;
  name: string;
  dialCode: string;
  sample: string;
}

export const DEFAULT_COUNTRY_CODE = '+63';

export const COUNTRY_CALLING_CODES: CountryCallingCode[] = [
  { iso: 'PH', name: 'Philippines', dialCode: '+63', sample: '917 123 4567' },
  { iso: 'US', name: 'United States', dialCode: '+1', sample: '202 555 0148' },
  { iso: 'CA', name: 'Canada', dialCode: '+1', sample: '416 555 0192' },
  { iso: 'GB', name: 'United Kingdom', dialCode: '+44', sample: '7700 900077' },
  { iso: 'AU', name: 'Australia', dialCode: '+61', sample: '412 345 678' },
  { iso: 'JP', name: 'Japan', dialCode: '+81', sample: '90 1234 5678' },
  { iso: 'KR', name: 'South Korea', dialCode: '+82', sample: '10 1234 5678' },
  { iso: 'SG', name: 'Singapore', dialCode: '+65', sample: '8123 4567' },
  { iso: 'MY', name: 'Malaysia', dialCode: '+60', sample: '12 345 6789' },
  { iso: 'ID', name: 'Indonesia', dialCode: '+62', sample: '812 3456 7890' },
  { iso: 'TH', name: 'Thailand', dialCode: '+66', sample: '81 234 5678' },
  { iso: 'VN', name: 'Vietnam', dialCode: '+84', sample: '91 234 56 78' },
  { iso: 'CN', name: 'China', dialCode: '+86', sample: '138 0013 8000' },
  { iso: 'HK', name: 'Hong Kong', dialCode: '+852', sample: '5123 4567' },
  { iso: 'TW', name: 'Taiwan', dialCode: '+886', sample: '912 345 678' },
  { iso: 'IN', name: 'India', dialCode: '+91', sample: '98765 43210' },
  { iso: 'AE', name: 'United Arab Emirates', dialCode: '+971', sample: '50 123 4567' },
  { iso: 'SA', name: 'Saudi Arabia', dialCode: '+966', sample: '50 123 4567' },
  { iso: 'QA', name: 'Qatar', dialCode: '+974', sample: '3312 3456' },
  { iso: 'DE', name: 'Germany', dialCode: '+49', sample: '151 23456789' },
  { iso: 'FR', name: 'France', dialCode: '+33', sample: '6 12 34 56 78' },
  { iso: 'ES', name: 'Spain', dialCode: '+34', sample: '612 34 56 78' },
  { iso: 'IT', name: 'Italy', dialCode: '+39', sample: '312 345 6789' },
  { iso: 'NZ', name: 'New Zealand', dialCode: '+64', sample: '21 123 4567' },
];

export function findCountryByIsoOrDial(dialCode: string, iso?: string): CountryCallingCode {
  if (iso) {
    const byIso = COUNTRY_CALLING_CODES.find((c) => c.iso === iso);
    if (byIso) return byIso;
  }
  return (
    COUNTRY_CALLING_CODES.find((c) => c.dialCode === dialCode) ??
    COUNTRY_CALLING_CODES[0]
  );
}

import { useState, type FormEvent } from 'react';
import { AlertCircle, Check, ChevronDown, ShieldCheck } from 'lucide-react';
import { PasswordInput } from './components/PasswordInput';
import { RegistrationSummary } from './components/RegistrationSummary';
import { SealPlaceholder } from './components/SealPlaceholder';
import {
  COUNTRY_CALLING_CODES,
  findCountryByIsoOrDial,
} from './data/countryCodes';
import {
  INITIAL_FORM_DATA,
  getPasswordStrength,
  sanitizePhoneInput,
  sanitizeSchoolIdInput,
  validateField,
  validateRegistrationForm,
  type FormErrors,
  type FormFieldName,
  type RegistrationFormData,
} from './utils/validation';

interface SubmissionRecord {
  data: RegistrationFormData;
  referenceNumber: string;
  submittedAt: string;
}

export default function App() {
  const [formData, setFormData] = useState<RegistrationFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FormFieldName, boolean>>>({});
  const [submission, setSubmission] = useState<SubmissionRecord | null>(null);

  const selectedCountry = findCountryByIsoOrDial(
    formData.countryCode,
    formData.countryIso
  );
  const passwordStrength = getPasswordStrength(formData.password);

  const updateField = (field: FormFieldName, rawValue: string) => {
    const value =
      field === 'contactNumber'
        ? sanitizePhoneInput(rawValue)
        : field === 'schoolId'
          ? sanitizeSchoolIdInput(rawValue)
          : rawValue;

    setFormData((prev) => {
      const next = { ...prev, [field]: value };

      if (touched[field]) {
        const nextError = validateField(field, next);
        setErrors((prevErrors) => {
          const updated = { ...prevErrors };
          if (nextError) updated[field] = nextError;
          else delete updated[field];
          return updated;
        });
      }

      // Re-validate confirmPassword live when password changes after confirmPassword was touched
      if (field === 'password' && touched.confirmPassword) {
        const confirmError = validateField('confirmPassword', next);
        setErrors((prevErrors) => {
          const updated = { ...prevErrors };
          if (confirmError) updated.confirmPassword = confirmError;
          else delete updated.confirmPassword;
          return updated;
        });
      }

      return next;
    });
  };

  const handleBlur = (field: FormFieldName) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const fieldError = validateField(field, formData);
    setErrors((prev) => {
      const next = { ...prev };
      if (fieldError) next[field] = fieldError;
      else delete next[field];
      return next;
    });
  };

  const handleCountryChange = (iso: string) => {
    const country = findCountryByIsoOrDial(formData.countryCode, iso);
    setFormData((prev) => {
      const next = {
        ...prev,
        countryIso: country.iso,
        countryCode: country.dialCode,
      };
      if (touched.contactNumber) {
        const contactError = validateField('contactNumber', next);
        setErrors((prevErrors) => {
          const updated = { ...prevErrors };
          if (contactError) updated.contactNumber = contactError;
          else delete updated.contactNumber;
          return updated;
        });
      }
      return next;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateRegistrationForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setTouched({
        schoolId: true,
        surname: true,
        givenName: true,
        middleInitial: true,
        suffix: true,
        email: true,
        contactNumber: true,
        password: true,
        confirmPassword: true,
      });
      return;
    }

    const codeSuffix = String(Math.floor(1000 + Math.random() * 9000));
    const formattedDate = new Intl.DateTimeFormat('en-PH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date());

    setSubmission({
      data: formData,
      referenceNumber: `LNU-COE-2026-${codeSuffix}`,
      submittedAt: formattedDate,
    });
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
    setTouched({});
    setSubmission(null);
  };

  const passwordsMatch =
    formData.password.length > 0 &&
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;

  const strengthBarColors: Record<number, string> = {
    0: 'bg-[#E2E8F0]',
    1: 'bg-[#DC2626]',
    2: 'bg-[#EAB308]',
    3: 'bg-[#2563EB]',
    4: 'bg-[#1D4ED8]',
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#EAF1FB]">
      {/* Top dark-blue academic backdrop band */}
      <div
        aria-hidden="true"
        className="h-32 sm:h-36 w-full bg-gradient-to-b from-[#071A40] via-[#0B2559] to-[#133B8A] border-b-4 border-[#FACC15]"
      />

      <main className="flex-1 -mt-24 sm:-mt-28 px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-4xl mx-auto">
          <section
            aria-labelledby="form-heading"
            className="bg-white rounded-2xl border border-[#BFDBFE] shadow-xl shadow-[#0B1F44]/10 overflow-hidden"
          >
            {/* Institutional Header */}
            <header className="bg-gradient-to-r from-[#081C44] via-[#0F2E6D] to-[#1D4ED8] text-white px-6 py-5 sm:px-8 sm:py-6 border-b-4 border-[#FACC15]">
              <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-7">
                <SealPlaceholder />

                <div className="text-center sm:text-left space-y-1">
                  <h1
                    id="form-heading"
                    className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-white leading-tight [text-wrap:balance]"
                  >
                    Leyte Normal University
                  </h1>
                  <p className="text-lg sm:text-xl font-semibold text-[#FACC15] tracking-tight">
                    College of Education
                  </p>
                  <p className="text-sm text-[#DBEAFE] pt-0.5">
                    Student Registration Form · Academic Year 2026–2027
                  </p>
                </div>
              </div>
            </header>

            {submission ? (
              <RegistrationSummary
                data={submission.data}
                referenceNumber={submission.referenceNumber}
                submittedAt={submission.submittedAt}
                onReset={handleReset}
              />
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="p-6 sm:p-8 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                  <div>
                    <h2 className="text-lg font-bold text-[#0B2559]">
                      Applicant Details
                    </h2>
                    <p className="text-sm text-[#475569]">
                      Please complete all required fields accurately.
                    </p>
                  </div>
                  <p className="text-xs font-medium text-[#1E3A8A]">
                    <span className="text-[#1D4ED8] font-bold" aria-hidden="true">
                      *
                    </span>{' '}
                    Indicates required field
                  </p>
                </div>

                {/* 1. Student Identification & Name Fields (Separate Inputs) */}
                <fieldset className="space-y-3">
                  <legend className="text-sm font-bold uppercase tracking-wider text-[#0B2559] flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-[#FACC15] text-[#0B1F44] text-xs font-bold tabular-nums">
                      1
                    </span>
                    <span>Student Identification &amp; Full Name</span>
                  </legend>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-4 flex flex-col gap-1.5">
                      <label
                        htmlFor="schoolId"
                        className="text-sm font-semibold text-[#0B2559] flex items-center gap-1"
                      >
                        <span>School ID</span>
                        <span className="text-[#1D4ED8]" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        id="schoolId"
                        name="schoolId"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        pattern="[0-9]{6}"
                        value={formData.schoolId}
                        onChange={(e) => updateField('schoolId', e.target.value)}
                        onBlur={() => handleBlur('schoolId')}
                        placeholder="e.g. 240123"
                        aria-required="true"
                        aria-invalid={Boolean(errors.schoolId)}
                        aria-describedby={
                          errors.schoolId ? 'schoolId-error' : 'schoolId-hint'
                        }
                        className={`w-full h-11 rounded-lg border bg-white px-3.5 text-sm font-mono tracking-wider text-[#0B1F44] placeholder:font-sans placeholder:tracking-normal placeholder:text-[#64748B] tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                          errors.schoolId
                            ? 'border-[#DC2626] focus-visible:border-[#DC2626] focus-visible:ring-[#DC2626]/30'
                            : 'border-[#CBD5E1] hover:border-[#60A5FA] focus-visible:border-[#1D4ED8]'
                        }`}
                      />
                      {errors.schoolId ? (
                        <p
                          id="schoolId-error"
                          role="alert"
                          className="text-xs font-medium text-[#B91C1C] flex items-start gap-1.5"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{errors.schoolId}</span>
                        </p>
                      ) : (
                        <p id="schoolId-hint" className="text-xs text-[#475569]">
                          Enter your 6-digit School ID number.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    {/* Surname */}
                    <div className="sm:col-span-4 flex flex-col gap-1.5">
                      <label
                        htmlFor="surname"
                        className="text-sm font-semibold text-[#0B2559] flex items-center gap-1"
                      >
                        <span>Surname</span>
                        <span className="text-[#1D4ED8]" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        id="surname"
                        name="surname"
                        type="text"
                        value={formData.surname}
                        onChange={(e) => updateField('surname', e.target.value)}
                        onBlur={() => handleBlur('surname')}
                        placeholder="e.g. Dela Cruz"
                        autoComplete="family-name"
                        aria-required="true"
                        aria-invalid={Boolean(errors.surname)}
                        aria-describedby={errors.surname ? 'surname-error' : undefined}
                        className={`w-full h-11 rounded-lg border bg-white px-3.5 text-sm text-[#0B1F44] placeholder:text-[#64748B] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                          errors.surname
                            ? 'border-[#DC2626] focus-visible:border-[#DC2626] focus-visible:ring-[#DC2626]/30'
                            : 'border-[#CBD5E1] hover:border-[#60A5FA] focus-visible:border-[#1D4ED8]'
                        }`}
                      />
                      {errors.surname && (
                        <p
                          id="surname-error"
                          role="alert"
                          className="text-xs font-medium text-[#B91C1C] flex items-start gap-1.5"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{errors.surname}</span>
                        </p>
                      )}
                    </div>

                    {/* Given Name */}
                    <div className="sm:col-span-4 flex flex-col gap-1.5">
                      <label
                        htmlFor="givenName"
                        className="text-sm font-semibold text-[#0B2559] flex items-center gap-1"
                      >
                        <span>Given Name</span>
                        <span className="text-[#1D4ED8]" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        id="givenName"
                        name="givenName"
                        type="text"
                        value={formData.givenName}
                        onChange={(e) => updateField('givenName', e.target.value)}
                        onBlur={() => handleBlur('givenName')}
                        placeholder="e.g. Juan"
                        autoComplete="given-name"
                        aria-required="true"
                        aria-invalid={Boolean(errors.givenName)}
                        aria-describedby={errors.givenName ? 'givenName-error' : undefined}
                        className={`w-full h-11 rounded-lg border bg-white px-3.5 text-sm text-[#0B1F44] placeholder:text-[#64748B] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                          errors.givenName
                            ? 'border-[#DC2626] focus-visible:border-[#DC2626] focus-visible:ring-[#DC2626]/30'
                            : 'border-[#CBD5E1] hover:border-[#60A5FA] focus-visible:border-[#1D4ED8]'
                        }`}
                      />
                      {errors.givenName && (
                        <p
                          id="givenName-error"
                          role="alert"
                          className="text-xs font-medium text-[#B91C1C] flex items-start gap-1.5"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{errors.givenName}</span>
                        </p>
                      )}
                    </div>

                    {/* Middle Initial / M.I. */}
                    <div className="sm:col-span-2 flex flex-col gap-1.5">
                      <label
                        htmlFor="middleInitial"
                        className="text-sm font-semibold text-[#0B2559] flex items-center justify-between gap-1"
                      >
                        <span>M.I.</span>
                        <span className="text-[11px] font-normal text-[#64748B]">
                          Optional
                        </span>
                      </label>
                      <input
                        id="middleInitial"
                        name="middleInitial"
                        type="text"
                        maxLength={5}
                        value={formData.middleInitial}
                        onChange={(e) => updateField('middleInitial', e.target.value)}
                        onBlur={() => handleBlur('middleInitial')}
                        placeholder="e.g. M."
                        autoComplete="additional-name"
                        aria-invalid={Boolean(errors.middleInitial)}
                        aria-describedby={
                          errors.middleInitial ? 'middleInitial-error' : undefined
                        }
                        className={`w-full h-11 rounded-lg border bg-white px-3.5 text-sm text-[#0B1F44] placeholder:text-[#64748B] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                          errors.middleInitial
                            ? 'border-[#DC2626] focus-visible:border-[#DC2626] focus-visible:ring-[#DC2626]/30'
                            : 'border-[#CBD5E1] hover:border-[#60A5FA] focus-visible:border-[#1D4ED8]'
                        }`}
                      />
                      {errors.middleInitial && (
                        <p
                          id="middleInitial-error"
                          role="alert"
                          className="text-xs font-medium text-[#B91C1C] flex items-start gap-1.5"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{errors.middleInitial}</span>
                        </p>
                      )}
                    </div>

                    {/* Suffix */}
                    <div className="sm:col-span-2 flex flex-col gap-1.5">
                      <label
                        htmlFor="suffix"
                        className="text-sm font-semibold text-[#0B2559] flex items-center justify-between gap-1"
                      >
                        <span>Suffix</span>
                        <span className="text-[11px] font-normal text-[#64748B]">
                          Optional
                        </span>
                      </label>
                      <input
                        id="suffix"
                        name="suffix"
                        type="text"
                        maxLength={10}
                        value={formData.suffix}
                        onChange={(e) => updateField('suffix', e.target.value)}
                        onBlur={() => handleBlur('suffix')}
                        placeholder="e.g. Jr."
                        autoComplete="honorific-suffix"
                        aria-invalid={Boolean(errors.suffix)}
                        aria-describedby={errors.suffix ? 'suffix-error' : undefined}
                        className={`w-full h-11 rounded-lg border bg-white px-3.5 text-sm text-[#0B1F44] placeholder:text-[#64748B] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                          errors.suffix
                            ? 'border-[#DC2626] focus-visible:border-[#DC2626] focus-visible:ring-[#DC2626]/30'
                            : 'border-[#CBD5E1] hover:border-[#60A5FA] focus-visible:border-[#1D4ED8]'
                        }`}
                      />
                      {errors.suffix && (
                        <p
                          id="suffix-error"
                          role="alert"
                          className="text-xs font-medium text-[#B91C1C] flex items-start gap-1.5"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{errors.suffix}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </fieldset>

                {/* 2 & 3. Email and Contact # */}
                <fieldset className="space-y-3 pt-4 border-t border-[#E2E8F0]">
                  <legend className="text-sm font-bold uppercase tracking-wider text-[#0B2559] flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-[#FACC15] text-[#0B1F44] text-xs font-bold tabular-nums">
                      2
                    </span>
                    <span>Contact Information</span>
                  </legend>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Email Address */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="email"
                        className="text-sm font-semibold text-[#0B2559] flex items-center gap-1"
                      >
                        <span>Email</span>
                        <span className="text-[#1D4ED8]" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        onBlur={() => handleBlur('email')}
                        placeholder="for example, youremail@email.com"
                        autoComplete="email"
                        aria-required="true"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'email-error' : undefined}
                        className={`w-full h-11 rounded-lg border bg-white px-3.5 text-sm text-[#0B1F44] placeholder:text-[#64748B] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                          errors.email
                            ? 'border-[#DC2626] focus-visible:border-[#DC2626] focus-visible:ring-[#DC2626]/30'
                            : 'border-[#CBD5E1] hover:border-[#60A5FA] focus-visible:border-[#1D4ED8]'
                        }`}
                      />
                      {errors.email && (
                        <p
                          id="email-error"
                          role="alert"
                          className="text-xs font-medium text-[#B91C1C] flex items-start gap-1.5"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>

                    {/* Contact # with International Country Calling Code */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="contactNumber"
                        className="text-sm font-semibold text-[#0B2559] flex items-center gap-1"
                      >
                        <span>Contact #</span>
                        <span className="text-[#1D4ED8]" aria-hidden="true">
                          *
                        </span>
                      </label>

                      <div className="flex items-stretch gap-2">
                        <div className="relative shrink-0">
                          <label htmlFor="countryCode" className="sr-only">
                            Country calling code
                          </label>
                          <select
                            id="countryCode"
                            name="countryCode"
                            aria-label="Country calling code"
                            value={selectedCountry.iso}
                            onChange={(e) => handleCountryChange(e.target.value)}
                            className="peer absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          >
                            {COUNTRY_CALLING_CODES.map((country) => (
                              <option key={country.iso} value={country.iso}>
                                {country.name} ({country.dialCode})
                              </option>
                            ))}
                          </select>
                          <div
                            aria-hidden="true"
                            className="h-11 rounded-lg border border-[#1E3A8A] bg-[#EFF6FF] px-3 flex items-center gap-1.5 text-sm font-mono font-semibold text-[#0B2559] tabular-nums whitespace-nowrap pointer-events-none transition-colors duration-150 peer-hover:bg-[#DBEAFE] peer-focus-visible:ring-2 peer-focus-visible:ring-[#FACC15] peer-focus-visible:border-[#1D4ED8]"
                          >
                            <span>{selectedCountry.iso}</span>
                            <span className="text-[#1D4ED8]">{selectedCountry.dialCode}</span>
                            <ChevronDown className="w-4 h-4 text-[#1E3A8A] ml-0.5" />
                          </div>
                        </div>

                        <div className="relative flex-1 min-w-0">
                          <input
                            id="contactNumber"
                            name="contactNumber"
                            type="tel"
                            inputMode="tel"
                            value={formData.contactNumber}
                            onChange={(e) => updateField('contactNumber', e.target.value)}
                            onBlur={() => handleBlur('contactNumber')}
                            placeholder={selectedCountry.sample}
                            autoComplete="tel-national"
                            aria-required="true"
                            aria-invalid={Boolean(errors.contactNumber)}
                            aria-describedby={
                              errors.contactNumber
                                ? 'contactNumber-error'
                                : 'contactNumber-hint'
                            }
                            className={`w-full h-11 rounded-lg border bg-white px-3.5 text-sm font-mono text-[#0B1F44] placeholder:font-sans placeholder:text-[#64748B] tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                              errors.contactNumber
                                ? 'border-[#DC2626] focus-visible:border-[#DC2626] focus-visible:ring-[#DC2626]/30'
                                : 'border-[#CBD5E1] hover:border-[#60A5FA] focus-visible:border-[#1D4ED8]'
                            }`}
                          />
                        </div>
                      </div>

                      {errors.contactNumber ? (
                        <p
                          id="contactNumber-error"
                          role="alert"
                          className="text-xs font-medium text-[#B91C1C] flex items-start gap-1.5"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{errors.contactNumber}</span>
                        </p>
                      ) : (
                        <p id="contactNumber-hint" className="text-xs text-[#475569]">
                          Selected: {selectedCountry.name} ({selectedCountry.dialCode})
                        </p>
                      )}
                    </div>
                  </div>
                </fieldset>

                {/* 4 & 5. Password & Confirm Password */}
                <fieldset className="space-y-3 pt-4 border-t border-[#E2E8F0]">
                  <legend className="text-sm font-bold uppercase tracking-wider text-[#0B2559] flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-[#FACC15] text-[#0B1F44] text-xs font-bold tabular-nums">
                      3
                    </span>
                    <span>Account Security</span>
                  </legend>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <PasswordInput
                      id="password"
                      label="Password"
                      value={formData.password}
                      placeholder="Create a strong password"
                      onChange={(val) => updateField('password', val)}
                      onBlur={() => handleBlur('password')}
                      error={errors.password}
                    />

                    <PasswordInput
                      id="confirmPassword"
                      label="Confirm Password"
                      value={formData.confirmPassword}
                      placeholder="Re-enter your password"
                      onChange={(val) => updateField('confirmPassword', val)}
                      onBlur={() => handleBlur('confirmPassword')}
                      error={errors.confirmPassword}
                    />
                  </div>

                  {/* Password Requirements & Strength Meter */}
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0B2559]">
                        <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                        <span>Password Strength:</span>
                        <span className="text-[#1D4ED8]">{passwordStrength.label}</span>
                      </div>

                      {passwordsMatch && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5132]">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Passwords match</span>
                        </span>
                      )}
                    </div>

                    <div
                      className="grid grid-cols-4 gap-1.5 h-1.5"
                      aria-hidden="true"
                    >
                      {[1, 2, 3, 4].map((segment) => (
                        <div
                          key={segment}
                          className={`rounded-full transition-colors duration-150 ${
                            passwordStrength.score >= segment
                              ? strengthBarColors[passwordStrength.score]
                              : 'bg-[#E2E8F0]'
                          }`}
                        />
                      ))}
                    </div>

                    <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#475569]">
                      <li className="inline-flex items-center gap-1.5">
                        <Check
                          className={`w-3.5 h-3.5 ${
                            passwordStrength.checks.minLength
                              ? 'text-[#1D4ED8]'
                              : 'text-[#94A3B8]'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={
                            passwordStrength.checks.minLength
                              ? 'font-medium text-[#0B2559]'
                              : ''
                          }
                        >
                          At least 8 characters
                        </span>
                      </li>
                      <li className="inline-flex items-center gap-1.5">
                        <Check
                          className={`w-3.5 h-3.5 ${
                            passwordStrength.checks.hasLetter
                              ? 'text-[#1D4ED8]'
                              : 'text-[#94A3B8]'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={
                            passwordStrength.checks.hasLetter
                              ? 'font-medium text-[#0B2559]'
                              : ''
                          }
                        >
                          At least 1 letter
                        </span>
                      </li>
                      <li className="inline-flex items-center gap-1.5">
                        <Check
                          className={`w-3.5 h-3.5 ${
                            passwordStrength.checks.hasNumber
                              ? 'text-[#1D4ED8]'
                              : 'text-[#94A3B8]'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={
                            passwordStrength.checks.hasNumber
                              ? 'font-medium text-[#0B2559]'
                              : ''
                          }
                        >
                          At least 1 number
                        </span>
                      </li>
                    </ul>
                  </div>
                </fieldset>

                {/* Form Actions */}
                <div className="pt-4 border-t border-[#E2E8F0] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="h-11 px-5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-sm font-semibold text-[#0B2559] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    Clear Form
                  </button>

                  <button
                    type="submit"
                    className="h-11 px-7 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] active:bg-[#1E3A8A] text-white text-sm font-semibold shadow-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] focus-visible:ring-offset-2 border-b-2 border-[#FACC15]"
                  >
                    Register
                  </button>
                </div>
              </form>
            )}
          </section>

          <footer className="mt-6 text-center text-xs text-[#334155]">
            Leyte Normal University · College of Education · Student Registration Portal
          </footer>
        </div>
      </main>
    </div>
  );
}

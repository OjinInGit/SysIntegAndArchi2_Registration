import { CheckCircle2, RotateCcw } from 'lucide-react';
import { findCountryByIsoOrDial } from '../data/countryCodes';
import {
  formatFullName,
  formatInternationalPhone,
  type RegistrationFormData,
} from '../utils/validation';

interface RegistrationSummaryProps {
  data: RegistrationFormData;
  referenceNumber: string;
  submittedAt: string;
  onReset: () => void;
}

export function RegistrationSummary({
  data,
  referenceNumber,
  submittedAt,
  onReset,
}: RegistrationSummaryProps) {
  const country = findCountryByIsoOrDial(data.countryCode, data.countryIso);
  const fullName = formatFullName(data);
  const fullPhone = formatInternationalPhone(data.countryCode, data.contactNumber);

  return (
    <div className="p-6 sm:p-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-[#E2E8F0]">
        <div className="w-12 h-12 rounded-full bg-[#EFF6FF] border-2 border-[#FACC15] flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-6 h-6 text-[#1D4ED8]" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-2xl font-serif font-bold text-[#0B1F44]">
            Registration Submitted
          </h2>
          <p className="text-sm text-[#475569] mt-1">
            Your student registration record has been validated and recorded for this demonstration.
          </p>
        </div>
      </div>

      <dl className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Reference No.
          </dt>
          <dd className="sm:col-span-2 text-sm font-mono font-semibold text-[#0B2559] tabular-nums">
            {referenceNumber}
          </dd>
        </div>

        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            School ID
          </dt>
          <dd className="sm:col-span-2 text-sm font-mono font-semibold text-[#0B2559] tabular-nums">
            {data.schoolId.trim()}
          </dd>
        </div>

        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Full Name
          </dt>
          <dd className="sm:col-span-2 text-sm font-semibold text-[#0B1F44]">
            {fullName}
          </dd>
        </div>

        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Name Breakdown
          </dt>
          <dd className="sm:col-span-2 text-sm text-[#334155]">
            Surname: <span className="font-medium text-[#0B1F44]">{data.surname.trim()}</span>
            <span aria-hidden="true"> · </span>
            Given Name: <span className="font-medium text-[#0B1F44]">{data.givenName.trim()}</span>
            {data.middleInitial.trim() && (
              <>
                <span aria-hidden="true"> · </span>
                M.I.: <span className="font-medium text-[#0B1F44]">{data.middleInitial.trim()}</span>
              </>
            )}
            {data.suffix.trim() && (
              <>
                <span aria-hidden="true"> · </span>
                Suffix: <span className="font-medium text-[#0B1F44]">{data.suffix.trim()}</span>
              </>
            )}
          </dd>
        </div>

        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Email Address
          </dt>
          <dd className="sm:col-span-2 text-sm font-medium text-[#1D4ED8] break-all">
            {data.email.trim()}
          </dd>
        </div>

        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Contact #
          </dt>
          <dd className="sm:col-span-2 text-sm font-mono font-medium text-[#0B1F44] tabular-nums">
            {fullPhone}{' '}
            <span className="font-sans text-xs text-[#475569]">
              ({country.name})
            </span>
          </dd>
        </div>

        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Submitted On
          </dt>
          <dd className="sm:col-span-2 text-sm text-[#334155] tabular-nums">
            {submittedAt}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className="text-xs text-[#475569]">
          College of Education · Leyte Normal University
        </p>

        <button
          type="button"
          onClick={onReset}
          className="h-11 px-5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] focus-visible:ring-offset-2"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Register Another Student</span>
        </button>
      </div>
    </div>
  );
}

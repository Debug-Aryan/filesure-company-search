import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  History,
  IndianRupee,
  MapPin,
} from 'lucide-react';
import {
  formatCurrencyINR,
  formatIncorporationDate,
  getMatchDisplayInfo,
} from '../../utils/formatters.js';

const STATUS_STYLES = {
  Active: {
    classes: 'bg-[#e6f6ec] text-[#157347]',
    dot: null,
  },
  Amalgamated: {
    classes: 'bg-[#e7f1fe] text-[#1d5ec4]',
    dot: 'bg-[#2b74e2]',
  },
  'Strike Off': {
    classes: 'bg-[#fdeaea] text-[#b4232c]',
    dot: 'bg-[#d93843]',
  },
  'Under Liquidation': {
    classes: 'bg-[#fef3d6] text-[#9c6106]',
    dot: 'bg-[#d9910e]',
  },
};

function CompanyCard({ result, onViewDetails }) {
  const { company, matchType, matchedField } = result;
  const statusMeta = STATUS_STYLES[company.status] ?? {
    classes: 'bg-slate-100 text-slate-700',
    dot: 'bg-slate-400',
  };

  const matchInfo = getMatchDisplayInfo(matchType);
  const matchedPreviousName =
    matchedField === 'old_name' && Boolean(company.old_name);

  return (
    <article className="rounded-xl border border-slate-200/90 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-slate-300 hover:shadow-[0_6px_18px_-8px_rgba(15,23,42,0.1)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <h3 className="text-[15px] font-semibold leading-snug text-slate-900 sm:text-base">
              {company.name}
            </h3>
            <span className="font-mono text-xs tracking-wide text-slate-500 break-all sm:text-[13px]">
              {company.company_number}
            </span>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${statusMeta.classes}`}
            >
              {statusMeta.dot ? (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`}
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="h-3 w-3 shrink-0"
                  aria-hidden="true"
                />
              )}
              {company.status}
            </span>
          </div>

          <dl className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-slate-600 sm:text-[13px]">
            <div className="inline-flex items-center gap-1.5">
              <MapPin
                className="h-3.5 w-3.5 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <dt className="sr-only">State</dt>
              <dd>{company.state}</dd>
            </div>

            <span className="text-slate-300" aria-hidden="true">
              &bull;
            </span>

            <div className="inline-flex items-center gap-1.5">
              <Calendar
                className="h-3.5 w-3.5 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <dt className="text-slate-500">Incorporated:</dt>
              <dd className="tabular-nums text-slate-700">
                {formatIncorporationDate(company.incorporated)}
              </dd>
            </div>

            <span className="text-slate-300" aria-hidden="true">
              &bull;
            </span>

            <div className="inline-flex items-center gap-1.5">
              <span
                className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-slate-300 text-slate-400"
                aria-hidden="true"
              >
                <IndianRupee className="h-2.5 w-2.5" />
              </span>
              <dt className="text-slate-500">Paid-up Capital:</dt>
              <dd className="tabular-nums text-slate-700">
                {formatCurrencyINR(company.paid_up_capital_inr)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3 sm:self-center">
          {matchInfo &&
            (!matchedPreviousName || matchType === 'fuzzy-previous-name') && (
              <span className="inline-flex items-center rounded-md border border-slate-200/80 bg-slate-100/90 px-2.5 py-1 text-xs font-medium text-slate-600">
                {matchInfo.label}
              </span>
            )}

          {onViewDetails && (
            <button
              type="button"
              onClick={() => onViewDetails(result)}
              className="group inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-xs font-medium whitespace-nowrap text-[#157364] transition-colors hover:text-[#0f5c50] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#157364] sm:text-[13px]"
            >
              View details
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>

      {matchedPreviousName && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#d4e9e4] bg-[#edf6f4] px-3.5 py-2 text-xs text-[#115e51] sm:text-[13px]">
          <History
            className="h-3.5 w-3.5 shrink-0 text-[#157364]"
            aria-hidden="true"
          />
          <p className="min-w-0">
            <span className="font-normal">Matched previous name:</span>{' '}
            <span className="font-semibold break-words">
              {company.old_name}
            </span>
          </p>
        </div>
      )}
    </article>
  );
}

export default CompanyCard;

import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  CircleDot,
  GitMerge,
  History,
} from 'lucide-react';
import {
  formatCurrencyINR,
  formatIncorporationDate,
  getMatchDisplayInfo,
} from '../../utils/formatters.js';

const STATUS_STYLES = {
  Active: {
    classes: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
    Icon: CheckCircle2,
  },
  Amalgamated: {
    classes: 'bg-blue-50 text-blue-800 ring-blue-600/20',
    Icon: GitMerge,
  },
  'Strike Off': {
    classes: 'bg-rose-50 text-rose-800 ring-rose-600/20',
    Icon: Ban,
  },
  'Under Liquidation': {
    classes: 'bg-amber-50 text-amber-900 ring-amber-600/25',
    Icon: AlertTriangle,
  },
};

const MATCH_TONE_CLASSES = {
  emerald: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
  blue: 'bg-blue-50 text-blue-800 ring-blue-600/20',
  teal: 'bg-teal-50 text-teal-800 ring-teal-600/20',
  amber: 'bg-amber-50 text-amber-900 ring-amber-600/25',
  slate: 'bg-slate-100 text-slate-700 ring-slate-500/20',
};

function CompanyCard({ result }) {
  const { company, matchType, matchedField } = result;
  const statusMeta = STATUS_STYLES[company.status] ?? {
    classes: 'bg-slate-100 text-slate-700 ring-slate-500/20',
    Icon: CircleDot,
  };
  const StatusIcon = statusMeta.Icon;

  const matchInfo = getMatchDisplayInfo(matchType);
  const matchedPreviousName =
    matchedField === 'old_name' && Boolean(company.old_name);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-base font-semibold leading-snug text-slate-900 sm:text-lg">
            {company.name}
          </h3>
          <p className="mt-1 font-mono text-xs font-medium tracking-wide text-slate-600 break-all sm:text-sm">
            {company.company_number}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusMeta.classes}`}
          >
            <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {company.status}
          </span>
        </div>
      </div>

      {matchedPreviousName && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-teal-200/80 bg-teal-50/70 px-3 py-2 text-sm text-teal-900">
          <History
            className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
            aria-hidden="true"
          />
          <p className="min-w-0">
            <span className="font-semibold">Matched previous name:</span>{' '}
            <span className="break-words">{company.old_name}</span>
          </p>
        </div>
      )}

      {matchInfo && !matchedPreviousName && (
        <div className="mt-3">
          <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
              MATCH_TONE_CLASSES[matchInfo.tone] ?? MATCH_TONE_CLASSES.slate
            }`}
          >
            {matchInfo.label}
          </span>
        </div>
      )}

      {matchInfo && matchedPreviousName && matchType === 'fuzzy-previous-name' && (
        <div className="mt-2">
          <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${MATCH_TONE_CLASSES.amber}`}
          >
            {matchInfo.label}
          </span>
        </div>
      )}

      <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3.5 sm:grid-cols-3">
        <div>
          <dt className="text-xs font-medium text-slate-500">State</dt>
          <dd className="mt-0.5 text-sm font-medium text-slate-900">
            {company.state}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-500">Incorporated</dt>
          <dd className="mt-0.5 text-sm font-medium tabular-nums text-slate-900">
            {formatIncorporationDate(company.incorporated)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-500">
            Paid-up Capital
          </dt>
          <dd className="mt-0.5 text-sm font-medium tabular-nums text-slate-900">
            {formatCurrencyINR(company.paid_up_capital_inr)}
          </dd>
        </div>
      </dl>
    </article>
  );
}

export default CompanyCard;

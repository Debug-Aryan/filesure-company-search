import { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  History,
  IndianRupee,
  MapPin,
  X,
} from 'lucide-react';
import {
  formatCurrencyINR,
  formatIncorporationDate,
  getMatchDisplayInfo,
} from '../../utils/formatters.js';

const STATUS_BADGE_STYLES = {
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

function CompanyDetailModal({ result, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!result) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [result, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [result]);

  if (!result) {
    return null;
  }

  const { company, matchType, matchedField } = result;
  const statusStyle = STATUS_BADGE_STYLES[company.status] ?? {
    classes: 'bg-slate-100 text-slate-700',
    dot: 'bg-slate-400',
  };
  const matchInfo = getMatchDisplayInfo(matchType);

  async function handleCopyCin() {
    try {
      await navigator.clipboard.writeText(company.company_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="company-detail-title"
    >
      <div
        className="absolute inset-0 bg-slate-900/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="dropdown-menu-enter relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${statusStyle.classes}`}
              >
                {statusStyle.dot ? (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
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
              {matchInfo && (
                <span className="inline-flex items-center rounded-md border border-slate-200/80 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  {matchInfo.label}
                </span>
              )}
            </div>

            <h2
              id="company-detail-title"
              className="text-lg font-semibold leading-snug text-slate-900"
            >
              {company.name}
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-medium tracking-wide text-slate-600 sm:text-sm">
                {company.company_number}
              </span>
              <button
                type="button"
                onClick={handleCopyCin}
                aria-label="Copy company number"
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#157364]"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-3 w-3 text-[#157364]"
                      aria-hidden="true"
                    />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    Copy CIN
                  </>
                )}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close company details"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#157364]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {company.old_name && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#d4e9e4] bg-[#edf6f4] px-3.5 py-2.5 text-sm text-[#115e51]">
            <History
              className="mt-0.5 h-4 w-4 shrink-0 text-[#157364]"
              aria-hidden="true"
            />
            <p className="min-w-0">
              <span className="font-normal">
                {matchedField === 'old_name'
                  ? 'Matched previous name:'
                  : 'Previous name:'}
              </span>{' '}
              <span className="font-semibold break-words">
                {company.old_name}
              </span>
            </p>
          </div>
        )}

        <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              State
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {company.state}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Calendar
                className="h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              Incorporated
            </dt>
            <dd className="mt-1 text-sm font-semibold tabular-nums text-slate-900">
              {formatIncorporationDate(company.incorporated)}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <IndianRupee
                className="h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              Paid-up Capital
            </dt>
            <dd className="mt-1 text-sm font-semibold tabular-nums text-slate-900">
              {formatCurrencyINR(company.paid_up_capital_inr)}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center rounded-lg bg-[#157364] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#105c50] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#157364] focus-visible:ring-offset-2"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default CompanyDetailModal;

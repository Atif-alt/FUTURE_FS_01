import type { LeadSource, LeadStatus } from '../types/lead';

const STATUS_STYLES: Record<LeadStatus, string> = {
  New: 'bg-sky-50 text-sky-700 ring-sky-200',
  Contacted: 'bg-amber-50 text-amber-700 ring-amber-200',
  Qualified: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  Converted: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Lost: 'bg-slate-100 text-slate-600 ring-slate-200',
};

const STATUS_DOTS: Record<LeadStatus, string> = {
  New: 'bg-sky-500',
  Contacted: 'bg-amber-500',
  Qualified: 'bg-indigo-500',
  Converted: 'bg-emerald-500',
  Lost: 'bg-slate-400',
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[status]}`} />
      {status}
    </span>
  );
}

export function SourceBadge({ source }: { source: LeadSource }) {
  return (
    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
      {source}
    </span>
  );
}

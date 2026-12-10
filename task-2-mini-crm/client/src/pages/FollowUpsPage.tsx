import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Loader2,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { FollowUpFilter, Lead } from '../types/lead';
import { formatDateTime, getFollowUpState } from '../utils/formatters';

const TABS: Array<{ id: FollowUpFilter; label: string }> = [
  { id: 'overdue', label: 'Overdue' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
];

export function FollowUpsPage() {
  const { api } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<FollowUpFilter>('overdue');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadFollowUps = useCallback(async () => {
    try {
      setError('');
      setLoading(true);
      const data = await api.listLeads({
        followUpFilter: activeTab,
        sortBy: 'followUpDate',
        sortOrder: activeTab === 'completed' ? 'desc' : 'asc',
        limit: 50,
      });
      setLeads(data.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load follow-ups.');
    } finally {
      setLoading(false);
    }
  }, [api, activeTab]);

  useEffect(() => {
    loadFollowUps();
  }, [loadFollowUps]);

  const handleToggleCompleted = async (lead: Lead) => {
    try {
      setUpdatingId(lead.id);
      const nextCompleted = !lead.followUpCompleted;
      await api.updateFollowUp(lead.id, { followUpCompleted: nextCompleted });
      showToast({
        title: nextCompleted ? 'Follow-up completed' : 'Follow-up reopened',
        description: lead.fullName,
        variant: 'success',
      });
      await loadFollowUps();
    } catch (err) {
      showToast({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Unable to update follow-up.',
        variant: 'error',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          Stay on top of overdue, upcoming, and completed client follow-ups.
        </p>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="text-sm font-medium">{error}</p>
              <button
                type="button"
                onClick={loadFollowUps}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          </div>
        </div>
      ) : leads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <CalendarClock className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 font-display text-base font-bold text-slate-900">
            No {activeTab} follow-ups
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Schedule follow-up dates from any lead detail page to track them here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {leads.map((lead) => {
            const state = getFollowUpState(lead);
            return (
              <div
                key={lead.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/leads/${lead.id}`}
                      className="font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {lead.fullName}
                    </Link>
                    <StatusBadge status={lead.status} />
                    {state === 'overdue' && (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200">
                        Overdue
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {lead.company ? `${lead.company} · ` : ''}
                    {lead.email}
                  </p>
                  <p className="text-xs font-medium text-slate-600">
                    Due: {formatDateTime(lead.followUpDate)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/leads/${lead.id}`}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Open Lead
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleCompleted(lead)}
                    disabled={updatingId === lead.id}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold disabled:opacity-60 ${
                      lead.followUpCompleted
                        ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {lead.followUpCompleted ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reopen
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark complete
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

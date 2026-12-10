import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Loader2,
  PhoneCall,
  Plus,
  RefreshCw,
  Target,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DashboardCharts } from '../components/DashboardCharts';
import { LeadFormModal } from '../components/LeadFormModal';
import { SourceBadge, StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { DashboardStats, LeadPayload } from '../types/lead';
import { formatDate, formatDateTime } from '../utils/formatters';

export function DashboardPage() {
  const { api, user } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    try {
      setError('');
      setLoading(true);
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleCreateLead = async (payload: LeadPayload) => {
    await api.createLead(payload);
    showToast({ title: 'Lead created', description: `${payload.fullName} added to pipeline.`, variant: 'success' });
    await loadStats();
  };

  const handleCompleteFollowUp = async (leadId: string, fullName: string) => {
    try {
      setCompletingId(leadId);
      await api.updateFollowUp(leadId, { followUpCompleted: true });
      showToast({
        title: 'Follow-up completed',
        description: `Marked follow-up for ${fullName} as done.`,
        variant: 'success',
      });
      await loadStats();
    } catch (err) {
      showToast({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Unable to complete follow-up.',
        variant: 'error',
      });
    } finally {
      setCompletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[360px] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-600">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          <p className="text-sm font-medium">Loading dashboard metrics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div className="flex-1">
            <h2 className="font-display text-base font-bold">Unable to load dashboard</h2>
            <p className="mt-1 text-sm text-rose-700">{error}</p>
            <button
              type="button"
              onClick={loadStats}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const kpiCards = [
    {
      label: 'Total Leads',
      value: stats.totalLeads,
      icon: Users,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'New Leads',
      value: stats.newLeads,
      icon: UserPlus,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Contacted Leads',
      value: stats.contactedLeads,
      icon: PhoneCall,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Qualified Leads',
      value: stats.qualifiedLeads,
      icon: Target,
      tone: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Converted Leads',
      value: stats.convertedLeads,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Conversion Rate',
      value: `${stats.conversionRate}%`,
      icon: TrendingUp,
      tone: 'bg-teal-50 text-teal-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-600">
            Real-time pipeline metrics computed from your Cloud Firestore leads.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/leads"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            View all leads
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Lead
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <section aria-label="Key Performance Indicators" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="tabular-nums mt-3 font-display text-2xl font-bold text-slate-900">
                {card.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Visualizations */}
      <DashboardCharts stats={stats} />

      {/* Recent Leads & Upcoming Follow-ups */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">Recent Leads</h2>
              <p className="text-xs text-slate-500">Latest prospects added to your pipeline</p>
            </div>
            <Link
              to="/leads"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              See all
            </Link>
          </div>

          {stats.recentLeads.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <Users className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-700">No leads yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Add your first lead to start tracking your pipeline.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.recentLeads.map((lead) => (
                <li key={lead.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      to={`/leads/${lead.id}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {lead.fullName}
                    </Link>
                    <p className="truncate text-xs text-slate-500">
                      {lead.company ? `${lead.company} · ` : ''}
                      {lead.email}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <SourceBadge source={lead.source} />
                    <StatusBadge status={lead.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Upcoming Follow-ups
              </h2>
              <p className="text-xs text-slate-500">
                {stats.overdueFollowUpsCount > 0
                  ? `${stats.overdueFollowUpsCount} overdue · ${stats.upcomingFollowUpsCount} scheduled`
                  : `${stats.upcomingFollowUpsCount} scheduled follow-ups`}
              </p>
            </div>
            <Link
              to="/follow-ups"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Manage queue
            </Link>
          </div>

          {stats.upcomingFollowUps.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <CalendarClock className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-700">No pending follow-ups</p>
              <p className="mt-1 text-xs text-slate-500">
                Set a follow-up date on any lead to keep momentum going.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.upcomingFollowUps.map((item) => (
                <li
                  key={item.leadId}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/leads/${item.leadId}`}
                        className="truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {item.fullName}
                      </Link>
                      {item.isOverdue && (
                        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200">
                          Overdue
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Due {formatDateTime(item.followUpDate)} · Added{' '}
                      {formatDate(item.followUpDate)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCompleteFollowUp(item.leadId, item.fullName)}
                    disabled={completingId === item.leadId}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {completingId === item.leadId ? 'Saving...' : 'Mark complete'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <LeadFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateLead}
        defaultAssignedUser={user?.displayName || user?.email || ''}
      />
    </div>
  );
}

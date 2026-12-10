import type { DashboardStats, LeadSource, LeadStatus } from '../types/lead';

const STATUS_BAR_COLORS: Record<LeadStatus, string> = {
  New: 'bg-sky-500',
  Contacted: 'bg-amber-500',
  Qualified: 'bg-indigo-500',
  Converted: 'bg-emerald-500',
  Lost: 'bg-slate-400',
};

const SOURCE_BAR_COLORS: Record<LeadSource, string> = {
  Website: 'bg-indigo-600',
  LinkedIn: 'bg-sky-600',
  Referral: 'bg-emerald-600',
  Email: 'bg-violet-600',
  'Social Media': 'bg-pink-500',
  Other: 'bg-slate-500',
};

export function DashboardCharts({ stats }: { stats: DashboardStats }) {
  const total = Math.max(stats.totalLeads, 1);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Leads by Status */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">Leads by Status</h2>
            <p className="text-xs text-slate-500">Pipeline stage breakdown across all leads</p>
          </div>
          <span className="tabular-nums rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {stats.totalLeads} total
          </span>
        </div>

        <div className="space-y-3.5">
          {stats.byStatus.map((item) => {
            const pct = stats.totalLeads > 0 ? Math.round((item.count / total) * 100) : 0;
            return (
              <div key={item.status}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{item.status}</span>
                  <span className="tabular-nums text-slate-500">
                    {item.count} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${STATUS_BAR_COLORS[item.status]}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Leads by Source */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">Leads by Source</h2>
            <p className="text-xs text-slate-500">Acquisition channels driving new prospects</p>
          </div>
          <span className="tabular-nums rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            {stats.bySource.filter((s) => s.count > 0).length} active channels
          </span>
        </div>

        <div className="space-y-3.5">
          {stats.bySource.map((item) => {
            const pct = stats.totalLeads > 0 ? Math.round((item.count / total) * 100) : 0;
            return (
              <div key={item.source}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{item.source}</span>
                  <span className="tabular-nums text-slate-500">
                    {item.count} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${SOURCE_BAR_COLORS[item.source]}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

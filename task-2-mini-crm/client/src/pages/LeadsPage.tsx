import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDownUp,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { LeadFormModal } from '../components/LeadFormModal';
import { SourceBadge, StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import {
  LEAD_SOURCES,
  LEAD_STATUSES,
  type FollowUpFilter,
  type Lead,
  type LeadPayload,
  type LeadSortField,
  type LeadSource,
  type LeadStatus,
  type SortOrder,
} from '../types/lead';
import { formatDate, getFollowUpState } from '../utils/formatters';

export function LeadsPage() {
  const { api, user } = useAuth();
  const { showToast } = useToast();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const limit = 10;

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 250);
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'All'>('All');
  const [sourceFilter, setSourceFilter] = useState<LeadSource | 'All'>('All');
  const [followUpFilter, setFollowUpFilter] = useState<FollowUpFilter>('all');
  const [sortBy, setSortBy] = useState<LeadSortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchLeads = useCallback(async () => {
    try {
      setError('');
      setLoading(true);
      const data = await api.listLeads({
        search: debouncedSearch,
        status: statusFilter,
        source: sourceFilter,
        followUpFilter,
        sortBy,
        sortOrder,
        page,
        limit,
      });
      setLeads(data.items);
      setTotal(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leads.');
    } finally {
      setLoading(false);
    }
  }, [api, debouncedSearch, statusFilter, sourceFilter, followUpFilter, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const resetFilters = () => {
    setSearchInput('');
    setStatusFilter('All');
    setSourceFilter('All');
    setFollowUpFilter('all');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
  };

  const hasActiveFilters =
    searchInput.trim() !== '' ||
    statusFilter !== 'All' ||
    sourceFilter !== 'All' ||
    followUpFilter !== 'all';

  const handleOpenCreate = () => {
    setEditingLead(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (lead: Lead) => {
    setEditingLead(lead);
    setFormModalOpen(true);
  };

  const handleFormSubmit = async (payload: LeadPayload) => {
    if (editingLead) {
      await api.updateLead(editingLead.id, payload);
      showToast({
        title: 'Lead updated',
        description: `${payload.fullName} has been updated.`,
        variant: 'success',
      });
    } else {
      await api.createLead(payload);
      showToast({
        title: 'Lead created',
        description: `${payload.fullName} has been added.`,
        variant: 'success',
      });
    }
    await fetchLeads();
  };

  const handleConfirmDelete = async () => {
    if (!leadToDelete) return;
    try {
      setDeleting(true);
      await api.deleteLead(leadToDelete.id);
      showToast({
        title: 'Lead deleted',
        description: `${leadToDelete.fullName} was removed.`,
        variant: 'info',
      });
      setLeadToDelete(null);
      await fetchLeads();
    } catch (err) {
      showToast({
        title: 'Delete failed',
        description: err instanceof Error ? err.message : 'Unable to delete lead.',
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  const renderFollowUpBadge = (lead: Lead) => {
    const state = getFollowUpState(lead);
    if (state === 'none') {
      return <span className="text-xs text-slate-400">Not scheduled</span>;
    }
    if (state === 'completed') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
          Done · {formatDate(lead.followUpDate)}
        </span>
      );
    }
    if (state === 'overdue') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
          Overdue · {formatDate(lead.followUpDate)}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200">
        <CalendarClock className="h-3 w-3" />
        {formatDate(lead.followUpDate)}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-600">
            Search, filter, sort, and manage all prospective customer records.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Lead
        </button>
      </div>

      {/* Filters & Search Toolbar */}
      <section
        aria-label="Search and filter leads"
        className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search leads"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, or company..."
              className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as LeadStatus | 'All');
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="All">All Statuses</option>
              {LEAD_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              aria-label="Filter by source"
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value as LeadSource | 'All');
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="All">All Sources</option>
              {LEAD_SOURCES.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              aria-label="Filter by follow-up"
              value={followUpFilter}
              onChange={(e) => {
                setFollowUpFilter(e.target.value as FollowUpFilter);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">All Follow-ups</option>
              <option value="upcoming">Upcoming</option>
              <option value="overdue">Overdue</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort leads by"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as LeadSortField);
                setPage(1);
              }}
              className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="createdAt">Created Date</option>
              <option value="fullName">Full Name</option>
              <option value="followUpDate">Follow-up Date</option>
            </select>
            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              aria-label={`Sort direction: ${sortOrder === 'asc' ? 'ascending' : 'descending'}`}
              title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white p-2 text-slate-600 hover:bg-slate-50"
            >
              <ArrowDownUp className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span className="tabular-nums">
            Showing {leads.length} of {total} lead{total === 1 ? '' : 's'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Content Area */}
      {loading ? (
        <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col items-center gap-3 text-slate-600">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
            <p className="text-sm font-medium">Loading leads...</p>
          </div>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <h2 className="font-display text-base font-bold">Could not load leads</h2>
              <p className="mt-1 text-sm text-rose-700">{error}</p>
              <button
                type="button"
                onClick={fetchLeads}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          </div>
        </div>
      ) : leads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 font-display text-base font-bold text-slate-900">
            {hasActiveFilters ? 'No matching leads found' : 'No leads in your pipeline yet'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {hasActiveFilters
              ? 'Try adjusting your search query or clearing active filters.'
              : 'Create your first lead to start tracking conversations and follow-ups.'}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Add your first lead
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Lead</th>
                    <th className="px-5 py-3.5">Company</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Source</th>
                    <th className="px-5 py-3.5">Follow-up</th>
                    <th className="px-5 py-3.5">Created</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="transition-colors hover:bg-slate-50/80">
                      <td className="px-5 py-4">
                        <Link
                          to={`/leads/${lead.id}`}
                          className="font-semibold text-slate-900 hover:text-indigo-600"
                        >
                          {lead.fullName}
                        </Link>
                        <p className="text-xs text-slate-500">{lead.email}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {lead.company || <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={lead.status} />
                      </td>
                      <td className="px-5 py-4">
                        <SourceBadge source={lead.source} />
                      </td>
                      <td className="px-5 py-4">{renderFollowUpBadge(lead)}</td>
                      <td className="tabular-nums px-5 py-4 text-xs text-slate-500">
                        {formatDate(lead.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/leads/${lead.id}`}
                            aria-label={`View ${lead.fullName}`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(lead)}
                            aria-label={`Edit ${lead.fullName}`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setLeadToDelete(lead)}
                            aria-label={`Delete ${lead.fullName}`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      to={`/leads/${lead.id}`}
                      className="font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {lead.fullName}
                    </Link>
                    <p className="text-xs text-slate-500">{lead.email}</p>
                    {lead.company && <p className="mt-0.5 text-xs text-slate-600">{lead.company}</p>}
                  </div>
                  <StatusBadge status={lead.status} />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <SourceBadge source={lead.source} />
                  {renderFollowUpBadge(lead)}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs text-slate-400">
                    Added {formatDate(lead.createdAt)}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/leads/${lead.id}`}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(lead)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeadToDelete(lead)}
                      className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm">
              <span className="tabular-nums text-xs text-slate-600">
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <LeadFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        initialLead={editingLead}
        defaultAssignedUser={user?.displayName || user?.email || ''}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(leadToDelete)}
        leadName={leadToDelete?.fullName || ''}
        onCancel={() => setLeadToDelete(null)}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />
    </div>
  );
}

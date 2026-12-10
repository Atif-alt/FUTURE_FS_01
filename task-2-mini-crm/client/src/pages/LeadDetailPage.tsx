import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquarePlus,
  Pencil,
  Phone,
  RotateCcw,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { LeadFormModal } from '../components/LeadFormModal';
import { SourceBadge, StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  LEAD_STATUSES,
  type Lead,
  type LeadNote,
  type LeadPayload,
  type LeadStatus,
} from '../types/lead';
import {
  formatDateTime,
  getFollowUpState,
  toDateTimeLocalInput,
} from '../utils/formatters';

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { api } = useAuth();
  const { showToast } = useToast();

  const [lead, setLead] = useState<Lead | null>(null);
  const [notes, setNotes] = useState<LeadNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [noteInput, setNoteInput] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  const [followUpInput, setFollowUpInput] = useState('');
  const [savingFollowUp, setSavingFollowUp] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadLeadData = useCallback(async () => {
    if (!id) return;
    try {
      setError('');
      setLoading(true);
      const [leadData, notesData] = await Promise.all([
        api.getLeadById(id),
        api.listNotes(id),
      ]);
      setLead(leadData);
      setNotes(notesData);
      setFollowUpInput(toDateTimeLocalInput(leadData.followUpDate));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load lead details.');
    } finally {
      setLoading(false);
    }
  }, [api, id]);

  useEffect(() => {
    loadLeadData();
  }, [loadLeadData]);

  const handleStatusChange = async (newStatus: LeadStatus) => {
    if (!lead || lead.status === newStatus) return;
    try {
      const updated = await api.updateLead(lead.id, { status: newStatus });
      setLead(updated);
      showToast({
        title: 'Status updated',
        description: `Lead moved to ${newStatus}.`,
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Status update failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    }
  };

  const handleEditSubmit = async (payload: LeadPayload) => {
    if (!lead) return;
    const updated = await api.updateLead(lead.id, payload);
    setLead(updated);
    setFollowUpInput(toDateTimeLocalInput(updated.followUpDate));
    showToast({ title: 'Lead updated', variant: 'success' });
  };

  const handleDelete = async () => {
    if (!lead) return;
    try {
      setDeleting(true);
      await api.deleteLead(lead.id);
      showToast({ title: 'Lead deleted', variant: 'info' });
      navigate('/leads', { replace: true });
    } catch (err) {
      showToast({
        title: 'Delete failed',
        description: err instanceof Error ? err.message : 'Unable to delete lead.',
        variant: 'error',
      });
      setDeleting(false);
    }
  };

  const handleSaveFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead) return;
    try {
      setSavingFollowUp(true);
      const isoDate = followUpInput ? new Date(followUpInput).toISOString() : null;
      const updated = await api.updateFollowUp(lead.id, {
        followUpDate: isoDate,
        followUpCompleted: isoDate ? false : false,
      });
      setLead(updated);
      showToast({
        title: isoDate ? 'Follow-up scheduled' : 'Follow-up cleared',
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Failed to update follow-up',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setSavingFollowUp(false);
    }
  };

  const handleToggleFollowUpCompleted = async () => {
    if (!lead || !lead.followUpDate) return;
    try {
      setSavingFollowUp(true);
      const updated = await api.updateFollowUp(lead.id, {
        followUpCompleted: !lead.followUpCompleted,
      });
      setLead(updated);
      showToast({
        title: updated.followUpCompleted ? 'Follow-up completed' : 'Follow-up reopened',
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setSavingFollowUp(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead || !noteInput.trim()) return;
    try {
      setAddingNote(true);
      const created = await api.addNote(lead.id, noteInput.trim());
      setNotes((prev) => [created, ...prev]);
      setNoteInput('');
      showToast({ title: 'Note added', variant: 'success' });
    } catch (err) {
      showToast({
        title: 'Could not add note',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setAddingNote(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="space-y-4">
        <Link
          to="/leads"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to leads
        </Link>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <h2 className="font-display text-base font-bold">Lead unavailable</h2>
              <p className="mt-1 text-sm">{error || 'Lead record not found.'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const followUpState = getFollowUpState(lead);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/leads"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Leads
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h2 className="font-display text-2xl font-bold text-slate-900">{lead.fullName}</h2>
            <StatusBadge status={lead.status} />
            <SourceBadge source={lead.source} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Change lead status"
            value={lead.status}
            onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm focus:border-indigo-500 focus:outline-none"
          >
            {LEAD_STATUSES.map((status) => (
              <option key={status} value={status}>
                Status: {status}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>

          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Contact Details & Follow-up */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h3 className="font-display text-base font-bold text-slate-900">Contact Details</h3>
            <dl className="mt-4 space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-xs text-slate-500">Email</dt>
                  <dd className="font-medium text-slate-900">{lead.email}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-xs text-slate-500">Phone</dt>
                  <dd className="font-medium text-slate-900">{lead.phone || '—'}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-xs text-slate-500">Company</dt>
                  <dd className="font-medium text-slate-900">{lead.company || '—'}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-xs text-slate-500">Assigned User</dt>
                  <dd className="font-medium text-slate-900">{lead.assignedUser || '—'}</dd>
                </div>
              </div>
            </dl>

            <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <p>Created: {formatDateTime(lead.createdAt)}</p>
              <p className="mt-1">Last updated: {formatDateTime(lead.updatedAt)}</p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">Follow-up</h3>
              {followUpState === 'overdue' && (
                <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                  Overdue
                </span>
              )}
              {followUpState === 'upcoming' && (
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">
                  Scheduled
                </span>
              )}
              {followUpState === 'completed' && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  Completed
                </span>
              )}
            </div>

            <form onSubmit={handleSaveFollowUp} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="detail-followup-date"
                  className="block text-xs font-medium text-slate-600"
                >
                  Schedule Follow-up Date
                </label>
                <input
                  id="detail-followup-date"
                  type="datetime-local"
                  value={followUpInput}
                  onChange={(e) => setFollowUpInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={savingFollowUp}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <CalendarClock className="h-3.5 w-3.5" />
                  Save Schedule
                </button>

                {lead.followUpDate && (
                  <button
                    type="button"
                    onClick={handleToggleFollowUpCompleted}
                    disabled={savingFollowUp}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold disabled:opacity-60 ${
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
                        Mark Complete
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>

        {/* Right Column: Summary Note & Activity Notes History */}
        <div className="space-y-6 lg:col-span-2">
          {lead.notes && (
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
                Lead Summary Notes
              </h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{lead.notes}</p>
            </section>
          )}

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h3 className="font-display text-base font-bold text-slate-900">
              Notes & Activity History
            </h3>
            <p className="text-xs text-slate-500">
              Record call summaries, client requests, and next steps.
            </p>

            <form onSubmit={handleAddNote} className="mt-4 space-y-3">
              <label htmlFor="new-note-input" className="sr-only">
                Add a note
              </label>
              <textarea
                id="new-note-input"
                rows={3}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Write a note about this lead..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={addingNote || !noteInput.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
                >
                  {addingNote ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <MessageSquarePlus className="h-4 w-4" />
                  )}
                  Add Note
                </button>
              </div>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-5">
              {notes.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  No notes logged yet for this lead.
                </p>
              ) : (
                <ul className="space-y-4">
                  {notes.map((note) => (
                    <li
                      key={note.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">
                          {note.authorName || note.authorEmail}
                        </span>
                        <time>{formatDateTime(note.createdAt)}</time>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-800">
                        {note.content}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>

      <LeadFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
        initialLead={lead}
      />

      <ConfirmDeleteModal
        isOpen={deleteOpen}
        leadName={lead.fullName}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        deleting={deleting}
      />
    </div>
  );
}

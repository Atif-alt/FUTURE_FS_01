import { AppError } from '../middleware/errorHandler.js';
import {
  LEAD_SOURCES,
  LEAD_STATUSES,
  type AuthenticatedUser,
  type CreateLeadInput,
  type DashboardStats,
  type FollowUpItem,
  type Lead,
  type LeadNote,
  type LeadQueryParams,
  type PaginatedLeadsResponse,
  type UpdateLeadInput,
} from '../types/lead.js';
import type { LeadRepository } from './leadRepository.js';

export class LeadService {
  constructor(private readonly repository: LeadRepository) {}

  private async getOwnedLeadOrThrow(leadId: string, ownerId: string): Promise<Lead> {
    const lead = await this.repository.findById(leadId);
    if (!lead) {
      throw new AppError(404, 'LEAD_NOT_FOUND', `Lead with ID "${leadId}" was not found`);
    }
    if (lead.ownerId !== ownerId) {
      throw new AppError(403, 'FORBIDDEN', 'You do not have permission to access this lead');
    }
    return lead;
  }

  async createLead(user: AuthenticatedUser, input: CreateLeadInput): Promise<Lead> {
    const now = new Date().toISOString();
    const followUpDate = input.followUpDate ?? null;
    const followUpCompleted = followUpDate ? Boolean(input.followUpCompleted) : false;

    const leadData: Omit<Lead, 'id'> = {
      ownerId: user.uid,
      fullName: input.fullName,
      email: input.email.toLowerCase(),
      phone: input.phone ?? '',
      company: input.company ?? '',
      status: input.status ?? 'New',
      source: input.source ?? 'Website',
      assignedUser: input.assignedUser?.trim() || user.name || user.email,
      notes: input.notes ?? '',
      followUpDate,
      followUpCompleted,
      followUpCompletedAt: followUpCompleted ? now : null,
      createdAt: now,
      updatedAt: now,
    };

    const created = await this.repository.create(leadData);

    // Seed initial note history entry when initial notes are supplied
    if (leadData.notes.trim().length > 0) {
      await this.repository.createNote(created.id, {
        leadId: created.id,
        ownerId: user.uid,
        authorName: user.name,
        authorEmail: user.email,
        content: leadData.notes.trim(),
        createdAt: now,
      });
    }

    return created;
  }

  async getLeadById(user: AuthenticatedUser, leadId: string): Promise<Lead> {
    return this.getOwnedLeadOrThrow(leadId, user.uid);
  }

  async listLeads(
    user: AuthenticatedUser,
    query: LeadQueryParams
  ): Promise<PaginatedLeadsResponse> {
    const allLeads = await this.repository.listByOwner(user.uid);
    const search = (query.search || '').trim().toLowerCase();
    const status = query.status || 'All';
    const source = query.source || 'All';
    const followUpFilter = query.followUpFilter || 'all';
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'desc';
    const page = query.page || 1;
    const limit = query.limit || 10;
    const nowMs = Date.now();

    const filtered = allLeads.filter((lead) => {
      if (search) {
        const haystack = [lead.fullName, lead.email, lead.company]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(search)) {
          return false;
        }
      }

      if (status !== 'All' && lead.status !== status) {
        return false;
      }

      if (source !== 'All' && lead.source !== source) {
        return false;
      }

      if (followUpFilter !== 'all') {
        if (!lead.followUpDate) {
          return false;
        }
        const dueMs = new Date(lead.followUpDate).getTime();
        if (followUpFilter === 'completed' && !lead.followUpCompleted) {
          return false;
        }
        if (followUpFilter === 'overdue' && (lead.followUpCompleted || dueMs >= nowMs)) {
          return false;
        }
        if (followUpFilter === 'upcoming' && (lead.followUpCompleted || dueMs < nowMs)) {
          return false;
        }
      }

      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      const direction = sortOrder === 'asc' ? 1 : -1;

      if (sortBy === 'fullName') {
        return a.fullName.localeCompare(b.fullName, undefined, { sensitivity: 'base' }) * direction;
      }

      if (sortBy === 'followUpDate') {
        if (!a.followUpDate && !b.followUpDate) return 0;
        if (!a.followUpDate) return 1;
        if (!b.followUpDate) return -1;
        return (
          (new Date(a.followUpDate).getTime() - new Date(b.followUpDate).getTime()) * direction
        );
      }

      return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * direction;
    });

    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const startIndex = (safePage - 1) * limit;
    const items = sorted.slice(startIndex, startIndex + limit);

    return {
      items,
      pagination: {
        page: safePage,
        limit,
        total,
        totalPages,
      },
    };
  }

  async updateLead(
    user: AuthenticatedUser,
    leadId: string,
    input: UpdateLeadInput
  ): Promise<Lead> {
    const existing = await this.getOwnedLeadOrThrow(leadId, user.uid);
    const now = new Date().toISOString();

    const nextFollowUpDate =
      input.followUpDate !== undefined ? input.followUpDate : existing.followUpDate;

    let nextCompleted = existing.followUpCompleted;
    let nextCompletedAt = existing.followUpCompletedAt;

    if (input.followUpDate === null) {
      nextCompleted = false;
      nextCompletedAt = null;
    } else if (input.followUpCompleted !== undefined) {
      nextCompleted = input.followUpCompleted;
      nextCompletedAt = input.followUpCompleted ? now : null;
    } else if (
      input.followUpDate !== undefined &&
      input.followUpDate !== existing.followUpDate
    ) {
      // Rescheduling a follow-up reopens it unless explicitly marked completed
      nextCompleted = false;
      nextCompletedAt = null;
    }

    const patch: Partial<Omit<Lead, 'id' | 'ownerId' | 'createdAt'>> = {
      ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
      ...(input.email !== undefined ? { email: input.email.toLowerCase() } : {}),
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
      ...(input.company !== undefined ? { company: input.company } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.source !== undefined ? { source: input.source } : {}),
      ...(input.assignedUser !== undefined ? { assignedUser: input.assignedUser } : {}),
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
      followUpDate: nextFollowUpDate,
      followUpCompleted: nextCompleted,
      followUpCompletedAt: nextCompletedAt,
      updatedAt: now,
    };

    const updated = await this.repository.update(leadId, patch);
    if (!updated) {
      throw new AppError(404, 'LEAD_NOT_FOUND', `Lead with ID "${leadId}" was not found`);
    }
    return updated;
  }

  async deleteLead(user: AuthenticatedUser, leadId: string): Promise<void> {
    await this.getOwnedLeadOrThrow(leadId, user.uid);
    const deleted = await this.repository.delete(leadId);
    if (!deleted) {
      throw new AppError(404, 'LEAD_NOT_FOUND', `Lead with ID "${leadId}" was not found`);
    }
  }

  async listNotes(user: AuthenticatedUser, leadId: string): Promise<LeadNote[]> {
    await this.getOwnedLeadOrThrow(leadId, user.uid);
    return this.repository.listNotes(leadId);
  }

  async addNote(
    user: AuthenticatedUser,
    leadId: string,
    content: string
  ): Promise<LeadNote> {
    await this.getOwnedLeadOrThrow(leadId, user.uid);
    const now = new Date().toISOString();

    const createdNote = await this.repository.createNote(leadId, {
      leadId,
      ownerId: user.uid,
      authorName: user.name,
      authorEmail: user.email,
      content: content.trim(),
      createdAt: now,
    });

    await this.repository.update(leadId, {
      updatedAt: now,
    });

    return createdNote;
  }

  async getDashboardStats(user: AuthenticatedUser): Promise<DashboardStats> {
    const leads = await this.repository.listByOwner(user.uid);
    const totalLeads = leads.length;

    const statusCounts = new Map<string, number>();
    for (const status of LEAD_STATUSES) {
      statusCounts.set(status, 0);
    }

    const sourceCounts = new Map<string, number>();
    for (const source of LEAD_SOURCES) {
      sourceCounts.set(source, 0);
    }

    for (const lead of leads) {
      statusCounts.set(lead.status, (statusCounts.get(lead.status) || 0) + 1);
      sourceCounts.set(lead.source, (sourceCounts.get(lead.source) || 0) + 1);
    }

    const newLeads = statusCounts.get('New') || 0;
    const contactedLeads = statusCounts.get('Contacted') || 0;
    const qualifiedLeads = statusCounts.get('Qualified') || 0;
    const convertedLeads = statusCounts.get('Converted') || 0;
    const lostLeads = statusCounts.get('Lost') || 0;

    const conversionRate =
      totalLeads > 0 ? Number(((convertedLeads / totalLeads) * 100).toFixed(1)) : 0;

    const recentLeads = [...leads]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    const nowMs = Date.now();
    const followUps: FollowUpItem[] = leads
      .filter((lead): lead is Lead & { followUpDate: string } =>
        Boolean(lead.followUpDate && !lead.followUpCompleted)
      )
      .map((lead) => ({
        leadId: lead.id,
        fullName: lead.fullName,
        email: lead.email,
        company: lead.company,
        status: lead.status,
        followUpDate: lead.followUpDate,
        followUpCompleted: lead.followUpCompleted,
        isOverdue: new Date(lead.followUpDate).getTime() < nowMs,
      }))
      .sort(
        (a, b) =>
          new Date(a.followUpDate).getTime() - new Date(b.followUpDate).getTime()
      );

    const overdueFollowUpsCount = followUps.filter((item) => item.isOverdue).length;
    const upcomingFollowUpsCount = followUps.filter((item) => !item.isOverdue).length;

    return {
      totalLeads,
      newLeads,
      contactedLeads,
      qualifiedLeads,
      convertedLeads,
      lostLeads,
      conversionRate,
      byStatus: LEAD_STATUSES.map((status) => ({
        status,
        count: statusCounts.get(status) || 0,
      })),
      bySource: LEAD_SOURCES.map((source) => ({
        source,
        count: sourceCounts.get(source) || 0,
      })),
      recentLeads,
      upcomingFollowUps: followUps.slice(0, 8),
      overdueFollowUpsCount,
      upcomingFollowUpsCount,
    };
  }
}

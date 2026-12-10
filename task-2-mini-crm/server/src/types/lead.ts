export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Converted',
  'Lost',
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_SOURCES = [
  'Website',
  'LinkedIn',
  'Referral',
  'Email',
  'Social Media',
  'Other',
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

export interface Lead {
  id: string;
  ownerId: string;
  fullName: string;
  email: string;
  phone: string;
  company: string;
  status: LeadStatus;
  source: LeadSource;
  assignedUser: string;
  notes: string;
  followUpDate: string | null;
  followUpCompleted: boolean;
  followUpCompletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LeadNote {
  id: string;
  leadId: string;
  ownerId: string;
  authorName: string;
  authorEmail: string;
  content: string;
  createdAt: string;
}

export interface CreateLeadInput {
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  status?: LeadStatus;
  source?: LeadSource;
  assignedUser?: string;
  notes?: string;
  followUpDate?: string | null;
  followUpCompleted?: boolean;
}

export interface UpdateLeadInput {
  fullName?: string;
  email?: string;
  phone?: string;
  company?: string;
  status?: LeadStatus;
  source?: LeadSource;
  assignedUser?: string;
  notes?: string;
  followUpDate?: string | null;
  followUpCompleted?: boolean;
}

export interface LeadQueryParams {
  search?: string;
  status?: LeadStatus | 'All';
  source?: LeadSource | 'All';
  followUpFilter?: 'all' | 'upcoming' | 'overdue' | 'completed';
  sortBy?: 'fullName' | 'createdAt' | 'followUpDate';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface PaginatedLeadsResponse {
  items: Lead[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface FollowUpItem {
  leadId: string;
  fullName: string;
  email: string;
  company: string;
  status: LeadStatus;
  followUpDate: string;
  followUpCompleted: boolean;
  isOverdue: boolean;
}

export interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  lostLeads: number;
  conversionRate: number;
  byStatus: Array<{ status: LeadStatus; count: number }>;
  bySource: Array<{ source: LeadSource; count: number }>;
  recentLeads: Lead[];
  upcomingFollowUps: FollowUpItem[];
  overdueFollowUpsCount: number;
  upcomingFollowUpsCount: number;
}

export interface AuthenticatedUser {
  uid: string;
  email: string;
  name: string;
}

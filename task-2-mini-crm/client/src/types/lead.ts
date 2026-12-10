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

export interface LeadPayload {
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  status: LeadStatus;
  source: LeadSource;
  assignedUser?: string;
  notes?: string;
  followUpDate?: string | null;
  followUpCompleted?: boolean;
}

export type FollowUpFilter = 'all' | 'upcoming' | 'overdue' | 'completed';
export type LeadSortField = 'createdAt' | 'fullName' | 'followUpDate';
export type SortOrder = 'asc' | 'desc';

export interface LeadQuery {
  search?: string;
  status?: LeadStatus | 'All';
  source?: LeadSource | 'All';
  followUpFilter?: FollowUpFilter;
  sortBy?: LeadSortField;
  sortOrder?: SortOrder;
  page?: number;
  limit?: number;
}

export interface PaginatedLeads {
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

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
}

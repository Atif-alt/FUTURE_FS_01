import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import type { CrmApi } from '../services/apiClient';
import type { DashboardStats, Lead } from '../types/lead';

export const mockStats: DashboardStats = {
  totalLeads: 4,
  newLeads: 1,
  contactedLeads: 1,
  qualifiedLeads: 1,
  convertedLeads: 1,
  lostLeads: 0,
  conversionRate: 25,
  byStatus: [
    { status: 'New', count: 1 },
    { status: 'Contacted', count: 1 },
    { status: 'Qualified', count: 1 },
    { status: 'Converted', count: 1 },
    { status: 'Lost', count: 0 },
  ],
  bySource: [
    { source: 'Website', count: 2 },
    { source: 'LinkedIn', count: 1 },
    { source: 'Referral', count: 1 },
    { source: 'Email', count: 0 },
    { source: 'Social Media', count: 0 },
    { source: 'Other', count: 0 },
  ],
  recentLeads: [
    {
      id: 'lead-1',
      ownerId: 'uid-1',
      fullName: 'Sarah Jenkins',
      email: 'sarah@acme.com',
      phone: '+1 555 1111',
      company: 'Acme Inc',
      status: 'Qualified',
      source: 'LinkedIn',
      assignedUser: 'Alex',
      notes: 'Demo booked',
      followUpDate: '2027-02-01T10:00:00.000Z',
      followUpCompleted: false,
      followUpCompletedAt: null,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
  ],
  upcomingFollowUps: [
    {
      leadId: 'lead-1',
      fullName: 'Sarah Jenkins',
      email: 'sarah@acme.com',
      company: 'Acme Inc',
      status: 'Qualified',
      followUpDate: '2027-02-01T10:00:00.000Z',
      followUpCompleted: false,
      isOverdue: false,
    },
  ],
  overdueFollowUpsCount: 0,
  upcomingFollowUpsCount: 1,
};

export const mockLead: Lead = mockStats.recentLeads[0];

export function createMockApi(overrides: Partial<CrmApi> = {}): CrmApi {
  return {
    getHealth: vi.fn().mockResolvedValue({ status: 'ok', firebaseConfigured: true }),
    getDashboardStats: vi.fn().mockResolvedValue(mockStats),
    listLeads: vi.fn().mockResolvedValue({
      items: [mockLead],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    }),
    getLeadById: vi.fn().mockResolvedValue(mockLead),
    createLead: vi.fn().mockResolvedValue(mockLead),
    updateLead: vi.fn().mockResolvedValue(mockLead),
    updateFollowUp: vi.fn().mockResolvedValue({ ...mockLead, followUpCompleted: true }),
    deleteLead: vi.fn().mockResolvedValue(undefined),
    listNotes: vi.fn().mockResolvedValue([]),
    addNote: vi.fn().mockResolvedValue({
      id: 'note-1',
      leadId: mockLead.id,
      ownerId: 'uid-1',
      authorName: 'Alex',
      authorEmail: 'alex@leadflow.dev',
      content: 'Follow-up call scheduled',
      createdAt: '2026-12-01T11:00:00.000Z',
    }),
    ...overrides,
  };
}

export function createMockAuthValue(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    user: { uid: 'uid-1', email: 'alex@leadflow.dev', displayName: 'Alex Rivera' },
    loading: false,
    firebaseConfigured: true,
    login: vi.fn().mockResolvedValue(undefined),
    register: vi.fn().mockResolvedValue(undefined),
    logout: vi.fn().mockResolvedValue(undefined),
    getToken: vi.fn().mockResolvedValue('mock-token'),
    api: createMockApi(),
    ...overrides,
  };
}

export function TestProviders({
  children,
  authValue,
  initialEntries = ['/'],
}: {
  children: React.ReactNode;
  authValue: AuthContextValue;
  initialEntries?: string[];
}) {
  return (
    <MemoryRouter initialEntries={initialEntries}>
      <ToastProvider>
        <AuthContext.Provider value={authValue}>{children}</AuthContext.Provider>
      </ToastProvider>
    </MemoryRouter>
  );
}

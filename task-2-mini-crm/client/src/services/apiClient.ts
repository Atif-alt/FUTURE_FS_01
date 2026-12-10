import type {
  DashboardStats,
  Lead,
  LeadNote,
  LeadPayload,
  LeadQuery,
  PaginatedLeads,
} from '../types/lead';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export type TokenGetter = () => Promise<string | null>;

async function request<T>(
  path: string,
  getToken: TokenGetter,
  init: RequestInit = {}
): Promise<T> {
  const token = await getToken();
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = API_BASE ? `${API_BASE}${path}` : path;
  const response = await fetch(url, {
    ...init,
    headers,
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const err = payload?.error;
    throw new ApiError(
      response.status,
      err?.code || 'API_ERROR',
      err?.message || `Request failed with status ${response.status}`,
      err?.details
    );
  }

  return payload as T;
}

export function createCrmApi(getToken: TokenGetter) {
  return {
    getHealth: async (): Promise<{ status: string; firebaseConfigured: boolean }> => {
      const url = API_BASE ? `${API_BASE}/api/health` : '/api/health';
      const response = await fetch(url);
      if (!response.ok) {
        throw new ApiError(response.status, 'HEALTH_CHECK_FAILED', 'API health check failed');
      }
      return response.json();
    },

    getDashboardStats: async (): Promise<DashboardStats> => {
      const data = await request<{ stats: DashboardStats }>('/api/dashboard/stats', getToken);
      return data.stats;
    },

    listLeads: async (query: LeadQuery = {}): Promise<PaginatedLeads> => {
      const params = new URLSearchParams();
      if (query.search) params.set('search', query.search);
      if (query.status && query.status !== 'All') params.set('status', query.status);
      if (query.source && query.source !== 'All') params.set('source', query.source);
      if (query.followUpFilter && query.followUpFilter !== 'all') {
        params.set('followUpFilter', query.followUpFilter);
      }
      if (query.sortBy) params.set('sortBy', query.sortBy);
      if (query.sortOrder) params.set('sortOrder', query.sortOrder);
      if (query.page) params.set('page', String(query.page));
      if (query.limit) params.set('limit', String(query.limit));

      const qs = params.toString();
      return request<PaginatedLeads>(`/api/leads${qs ? `?${qs}` : ''}`, getToken);
    },

    getLeadById: async (id: string): Promise<Lead> => {
      const data = await request<{ lead: Lead }>(`/api/leads/${encodeURIComponent(id)}`, getToken);
      return data.lead;
    },

    createLead: async (payload: LeadPayload): Promise<Lead> => {
      const data = await request<{ lead: Lead }>('/api/leads', getToken, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data.lead;
    },

    updateLead: async (id: string, payload: Partial<LeadPayload>): Promise<Lead> => {
      const data = await request<{ lead: Lead }>(`/api/leads/${encodeURIComponent(id)}`, getToken, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      return data.lead;
    },

    updateFollowUp: async (
      id: string,
      payload: { followUpDate?: string | null; followUpCompleted?: boolean }
    ): Promise<Lead> => {
      const data = await request<{ lead: Lead }>(
        `/api/leads/${encodeURIComponent(id)}/follow-up`,
        getToken,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }
      );
      return data.lead;
    },

    deleteLead: async (id: string): Promise<void> => {
      await request<{ message: string; id: string }>(
        `/api/leads/${encodeURIComponent(id)}`,
        getToken,
        {
          method: 'DELETE',
        }
      );
    },

    listNotes: async (leadId: string): Promise<LeadNote[]> => {
      const data = await request<{ notes: LeadNote[] }>(
        `/api/leads/${encodeURIComponent(leadId)}/notes`,
        getToken
      );
      return data.notes;
    },

    addNote: async (leadId: string, content: string): Promise<LeadNote> => {
      const data = await request<{ note: LeadNote }>(
        `/api/leads/${encodeURIComponent(leadId)}/notes`,
        getToken,
        {
          method: 'POST',
          body: JSON.stringify({ content }),
        }
      );
      return data.note;
    },
  };
}

export type CrmApi = ReturnType<typeof createCrmApi>;

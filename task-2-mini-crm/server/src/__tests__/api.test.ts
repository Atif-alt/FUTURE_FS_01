import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import type { TokenVerifier } from '../middleware/auth.js';
import type { LeadRepository } from '../services/leadRepository.js';
import type { Lead, LeadNote } from '../types/lead.js';

class InMemoryLeadRepository implements LeadRepository {
  private leads = new Map<string, Lead>();
  private notes = new Map<string, LeadNote[]>();
  private seq = 1;

  async listByOwner(ownerId: string): Promise<Lead[]> {
    return Array.from(this.leads.values()).filter((lead) => lead.ownerId === ownerId);
  }

  async findById(id: string): Promise<Lead | null> {
    return this.leads.get(id) ?? null;
  }

  async create(data: Omit<Lead, 'id'>): Promise<Lead> {
    const id = `lead_${this.seq++}`;
    const lead: Lead = { ...data, id };
    this.leads.set(id, lead);
    return lead;
  }

  async update(
    id: string,
    data: Partial<Omit<Lead, 'id' | 'ownerId' | 'createdAt'>>
  ): Promise<Lead | null> {
    const existing = this.leads.get(id);
    if (!existing) return null;
    const updated: Lead = { ...existing, ...data };
    this.leads.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const existed = this.leads.delete(id);
    this.notes.delete(id);
    return existed;
  }

  async listNotes(leadId: string): Promise<LeadNote[]> {
    const items = this.notes.get(leadId) ?? [];
    return [...items].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createNote(leadId: string, data: Omit<LeadNote, 'id'>): Promise<LeadNote> {
    const id = `note_${this.seq++}`;
    const note: LeadNote = { ...data, id };
    const existing = this.notes.get(leadId) ?? [];
    this.notes.set(leadId, [...existing, note]);
    return note;
  }
}

const fakeVerifier: TokenVerifier = {
  async verifyIdToken(token: string) {
    if (token === 'user-a-token') {
      return { uid: 'user-a', email: 'alice@leadflow.dev', name: 'Alice' };
    }
    if (token === 'user-b-token') {
      return { uid: 'user-b', email: 'bob@leadflow.dev', name: 'Bob' };
    }
    throw new Error('Invalid token');
  },
};

describe('LeadFlow CRM REST API', () => {
  let repo: InMemoryLeadRepository;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    repo = new InMemoryLeadRepository();
    app = createApp({
      tokenVerifier: fakeVerifier,
      leadRepository: repo,
      enableLogging: false,
    });
  });

  describe('GET /api/health', () => {
    it('returns service health metadata without requiring auth', async () => {
      const res = await request(app).get('/api/health');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.service).toBe('leadflow-crm-api');
      expect(typeof res.body.timestamp).toBe('string');
      expect(typeof res.body.firebaseConfigured).toBe('boolean');
    });
  });

  describe('Authentication middleware', () => {
    it('rejects requests without Authorization header with 401', async () => {
      const res = await request(app).get('/api/leads');
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    });

    it('rejects requests with invalid Bearer token with 401', async () => {
      const res = await request(app)
        .get('/api/dashboard/stats')
        .set('Authorization', 'Bearer expired-or-bad-token');

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    });

    it('rejects malformed Authorization header with 401', async () => {
      const res = await request(app)
        .post('/api/leads')
        .set('Authorization', 'Basic abc123')
        .send({ fullName: 'Test User', email: 'test@example.com' });

      expect(res.status).toBe(401);
    });
  });

  describe('Lead CRUD and ownership isolation', () => {
    it('creates a lead with defaults and seeds initial note history', async () => {
      const res = await request(app)
        .post('/api/leads')
        .set('Authorization', 'Bearer user-a-token')
        .send({
          fullName: 'Sarah Jenkins',
          email: 'SARAH@ACME.IO',
          phone: '+1 555 0100',
          company: 'Acme Corp',
          status: 'Qualified',
          source: 'LinkedIn',
          notes: 'Requested enterprise pricing deck',
          followUpDate: '2027-01-15T14:00:00.000Z',
        });

      expect(res.status).toBe(201);
      expect(res.body.lead).toMatchObject({
        ownerId: 'user-a',
        fullName: 'Sarah Jenkins',
        email: 'sarah@acme.io',
        company: 'Acme Corp',
        status: 'Qualified',
        source: 'LinkedIn',
        assignedUser: 'Alice',
        followUpCompleted: false,
      });

      const notesRes = await request(app)
        .get(`/api/leads/${res.body.lead.id}/notes`)
        .set('Authorization', 'Bearer user-a-token');

      expect(notesRes.status).toBe(200);
      expect(notesRes.body.notes).toHaveLength(1);
      expect(notesRes.body.notes[0].content).toBe('Requested enterprise pricing deck');
    });

    it('rejects invalid lead payloads with 400 validation errors', async () => {
      const res = await request(app)
        .post('/api/leads')
        .set('Authorization', 'Bearer user-a-token')
        .send({
          fullName: 'A',
          email: 'not-an-email',
          status: 'InvalidStatus',
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(Array.isArray(res.body.error.details)).toBe(true);
      expect(res.body.error.details.length).toBeGreaterThanOrEqual(3);
    });

    it('prevents another user from reading, updating, or deleting private leads', async () => {
      const createRes = await request(app)
        .post('/api/leads')
        .set('Authorization', 'Bearer user-a-token')
        .send({
          fullName: 'Private Prospect',
          email: 'private@example.com',
        });
      const leadId = createRes.body.lead.id;

      const getRes = await request(app)
        .get(`/api/leads/${leadId}`)
        .set('Authorization', 'Bearer user-b-token');
      expect(getRes.status).toBe(403);

      const putRes = await request(app)
        .put(`/api/leads/${leadId}`)
        .set('Authorization', 'Bearer user-b-token')
        .send({ status: 'Converted' });
      expect(putRes.status).toBe(403);

      const delRes = await request(app)
        .delete(`/api/leads/${leadId}`)
        .set('Authorization', 'Bearer user-b-token');
      expect(delRes.status).toBe(403);
    });

    it('updates and deletes a lead owned by the authenticated user', async () => {
      const createRes = await request(app)
        .post('/api/leads')
        .set('Authorization', 'Bearer user-a-token')
        .send({
          fullName: 'Marcus Vance',
          email: 'marcus@vance.co',
          status: 'New',
          source: 'Website',
        });
      const leadId = createRes.body.lead.id;

      const updateRes = await request(app)
        .put(`/api/leads/${leadId}`)
        .set('Authorization', 'Bearer user-a-token')
        .send({
          status: 'Contacted',
          company: 'Vance Labs',
        });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.lead.status).toBe('Contacted');
      expect(updateRes.body.lead.company).toBe('Vance Labs');

      const deleteRes = await request(app)
        .delete(`/api/leads/${leadId}`)
        .set('Authorization', 'Bearer user-a-token');
      expect(deleteRes.status).toBe(200);

      const fetchAfterDelete = await request(app)
        .get(`/api/leads/${leadId}`)
        .set('Authorization', 'Bearer user-a-token');
      expect(fetchAfterDelete.status).toBe(404);
    });
  });

  describe('Search, filtering, sorting, and pagination', () => {
    beforeEach(async () => {
      const seedLeads = [
        {
          fullName: 'Alice Mercer',
          email: 'alice@mercer.io',
          company: 'Mercer Cloud',
          status: 'New',
          source: 'Website',
        },
        {
          fullName: 'Zack Thornton',
          email: 'zack@thornton.dev',
          company: 'Thornton AI',
          status: 'Qualified',
          source: 'LinkedIn',
        },
        {
          fullName: 'Bella Rossi',
          email: 'bella@rossi.design',
          company: 'Rossi Studio',
          status: 'Qualified',
          source: 'Referral',
        },
      ];

      for (const item of seedLeads) {
        await request(app)
          .post('/api/leads')
          .set('Authorization', 'Bearer user-a-token')
          .send(item);
      }
    });

    it('searches by name, email, or company and filters by status/source', async () => {
      const searchRes = await request(app)
        .get('/api/leads?search=Thornton')
        .set('Authorization', 'Bearer user-a-token');

      expect(searchRes.status).toBe(200);
      expect(searchRes.body.items).toHaveLength(1);
      expect(searchRes.body.items[0].fullName).toBe('Zack Thornton');

      const filterRes = await request(app)
        .get('/api/leads?status=Qualified&source=Referral')
        .set('Authorization', 'Bearer user-a-token');

      expect(filterRes.status).toBe(200);
      expect(filterRes.body.items).toHaveLength(1);
      expect(filterRes.body.items[0].fullName).toBe('Bella Rossi');
    });

    it('sorts by fullName and paginates results accurately', async () => {
      const page1 = await request(app)
        .get('/api/leads?sortBy=fullName&sortOrder=asc&page=1&limit=2')
        .set('Authorization', 'Bearer user-a-token');

      expect(page1.status).toBe(200);
      expect(page1.body.items.map((l: Lead) => l.fullName)).toEqual([
        'Alice Mercer',
        'Bella Rossi',
      ]);
      expect(page1.body.pagination).toEqual({
        page: 1,
        limit: 2,
        total: 3,
        totalPages: 2,
      });

      const page2 = await request(app)
        .get('/api/leads?sortBy=fullName&sortOrder=asc&page=2&limit=2')
        .set('Authorization', 'Bearer user-a-token');

      expect(page2.body.items.map((l: Lead) => l.fullName)).toEqual(['Zack Thornton']);
    });
  });

  describe('Notes, follow-ups, and dashboard statistics', () => {
    it('adds notes, validates empty notes, and toggles follow-up completion', async () => {
      const createRes = await request(app)
        .post('/api/leads')
        .set('Authorization', 'Bearer user-a-token')
        .send({
          fullName: 'Elena Novak',
          email: 'elena@novak.io',
          status: 'Contacted',
          source: 'Email',
          followUpDate: '2025-01-01T10:00:00.000Z',
        });
      const leadId = createRes.body.lead.id;

      const badNote = await request(app)
        .post(`/api/leads/${leadId}/notes`)
        .set('Authorization', 'Bearer user-a-token')
        .send({ content: '   ' });
      expect(badNote.status).toBe(400);

      const goodNote = await request(app)
        .post(`/api/leads/${leadId}/notes`)
        .set('Authorization', 'Bearer user-a-token')
        .send({ content: 'Sent contract proposal for review.' });
      expect(goodNote.status).toBe(201);
      expect(goodNote.body.note.content).toBe('Sent contract proposal for review.');

      const followUpRes = await request(app)
        .patch(`/api/leads/${leadId}/follow-up`)
        .set('Authorization', 'Bearer user-a-token')
        .send({ followUpCompleted: true });

      expect(followUpRes.status).toBe(200);
      expect(followUpRes.body.lead.followUpCompleted).toBe(true);
      expect(followUpRes.body.lead.followUpCompletedAt).toBeTruthy();
    });

    it('computes dashboard stats dynamically from user leads', async () => {
      await request(app)
        .post('/api/leads')
        .set('Authorization', 'Bearer user-a-token')
        .send({
          fullName: 'Lead One',
          email: 'one@example.com',
          status: 'New',
          source: 'Website',
          followUpDate: '2024-05-01T10:00:00.000Z',
        });

      await request(app)
        .post('/api/leads')
        .set('Authorization', 'Bearer user-a-token')
        .send({
          fullName: 'Lead Two',
          email: 'two@example.com',
          status: 'Converted',
          source: 'Referral',
          followUpDate: '2028-05-01T10:00:00.000Z',
        });

      await request(app)
        .post('/api/leads')
        .set('Authorization', 'Bearer user-a-token')
        .send({
          fullName: 'Lead Three',
          email: 'three@example.com',
          status: 'Contacted',
          source: 'Website',
        });

      const statsRes = await request(app)
        .get('/api/dashboard/stats')
        .set('Authorization', 'Bearer user-a-token');

      expect(statsRes.status).toBe(200);
      expect(statsRes.body.stats).toMatchObject({
        totalLeads: 3,
        newLeads: 1,
        contactedLeads: 1,
        qualifiedLeads: 0,
        convertedLeads: 1,
        lostLeads: 0,
        conversionRate: 33.3,
        overdueFollowUpsCount: 1,
        upcomingFollowUpsCount: 1,
      });
      expect(statsRes.body.stats.recentLeads).toHaveLength(3);
      expect(statsRes.body.stats.upcomingFollowUps).toHaveLength(2);
    });
  });
});

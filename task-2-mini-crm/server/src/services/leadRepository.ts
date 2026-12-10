import type { Firestore } from 'firebase-admin/firestore';
import { getFirebaseFirestore } from '../config/firebase.js';
import type { Lead, LeadNote } from '../types/lead.js';

export interface LeadRepository {
  listByOwner(ownerId: string): Promise<Lead[]>;
  findById(id: string): Promise<Lead | null>;
  create(data: Omit<Lead, 'id'>): Promise<Lead>;
  update(id: string, data: Partial<Omit<Lead, 'id' | 'ownerId' | 'createdAt'>>): Promise<Lead | null>;
  delete(id: string): Promise<boolean>;
  listNotes(leadId: string): Promise<LeadNote[]>;
  createNote(leadId: string, data: Omit<LeadNote, 'id'>): Promise<LeadNote>;
}

const LEADS_COLLECTION = 'leads';
const NOTES_SUBCOLLECTION = 'notes';

export class FirestoreLeadRepository implements LeadRepository {
  private readonly getDb: () => Firestore;

  constructor(dbProvider?: () => Firestore) {
    this.getDb = dbProvider ?? getFirebaseFirestore;
  }

  async listByOwner(ownerId: string): Promise<Lead[]> {
    const db = this.getDb();
    const snapshot = await db
      .collection(LEADS_COLLECTION)
      .where('ownerId', '==', ownerId)
      .get();

    return snapshot.docs.map((doc) => ({
      ...(doc.data() as Omit<Lead, 'id'>),
      id: doc.id,
    }));
  }

  async findById(id: string): Promise<Lead | null> {
    const db = this.getDb();
    const doc = await db.collection(LEADS_COLLECTION).doc(id).get();
    if (!doc.exists) {
      return null;
    }
    return {
      ...(doc.data() as Omit<Lead, 'id'>),
      id: doc.id,
    };
  }

  async create(data: Omit<Lead, 'id'>): Promise<Lead> {
    const db = this.getDb();
    const docRef = await db.collection(LEADS_COLLECTION).add(data);
    return {
      ...data,
      id: docRef.id,
    };
  }

  async update(
    id: string,
    data: Partial<Omit<Lead, 'id' | 'ownerId' | 'createdAt'>>
  ): Promise<Lead | null> {
    const db = this.getDb();
    const docRef = db.collection(LEADS_COLLECTION).doc(id);
    const existing = await docRef.get();
    if (!existing.exists) {
      return null;
    }

    await docRef.update(data);
    const updated = await docRef.get();
    return {
      ...(updated.data() as Omit<Lead, 'id'>),
      id: updated.id,
    };
  }

  async delete(id: string): Promise<boolean> {
    const db = this.getDb();
    const docRef = db.collection(LEADS_COLLECTION).doc(id);
    const existing = await docRef.get();
    if (!existing.exists) {
      return false;
    }

    // Delete subcollection notes in batches to avoid orphaned documents
    const notesSnapshot = await docRef.collection(NOTES_SUBCOLLECTION).get();
    if (!notesSnapshot.empty) {
      const batch = db.batch();
      for (const noteDoc of notesSnapshot.docs) {
        batch.delete(noteDoc.ref);
      }
      await batch.commit();
    }

    await docRef.delete();
    return true;
  }

  async listNotes(leadId: string): Promise<LeadNote[]> {
    const db = this.getDb();
    const snapshot = await db
      .collection(LEADS_COLLECTION)
      .doc(leadId)
      .collection(NOTES_SUBCOLLECTION)
      .orderBy('createdAt', 'desc')
      .get();

    return snapshot.docs.map((doc) => ({
      ...(doc.data() as Omit<LeadNote, 'id'>),
      id: doc.id,
    }));
  }

  async createNote(leadId: string, data: Omit<LeadNote, 'id'>): Promise<LeadNote> {
    const db = this.getDb();
    const docRef = await db
      .collection(LEADS_COLLECTION)
      .doc(leadId)
      .collection(NOTES_SUBCOLLECTION)
      .add(data);

    return {
      ...data,
      id: docRef.id,
    };
  }
}

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { getFirebaseAuthInstance, isFirebaseConfigured } from '../config/firebase';
import { createCrmApi, type CrmApi } from '../services/apiClient';
import type { AuthUser } from '../types/lead';

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  firebaseConfigured: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  getToken: () => Promise<string | null>;
  api: CrmApi;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

function mapFirebaseUser(fbUser: User): AuthUser {
  return {
    uid: fbUser.uid,
    email: fbUser.email || '',
    displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'CRM User',
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = getFirebaseAuthInstance();
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(auth));

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setFirebaseUser(currentUser);
      setUser(currentUser ? mapFirebaseUser(currentUser) : null);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  const login = useCallback(
    async (email: string, password: string) => {
      if (!auth) {
        throw new Error(
          'Firebase is not configured. Add VITE_FIREBASE_* keys to client/.env before signing in.'
        );
      }
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      setFirebaseUser(cred.user);
      setUser(mapFirebaseUser(cred.user));
    },
    [auth]
  );

  const register = useCallback(
    async (fullName: string, email: string, password: string) => {
      if (!auth) {
        throw new Error(
          'Firebase is not configured. Add VITE_FIREBASE_* keys to client/.env before creating an account.'
        );
      }
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (fullName.trim()) {
        await updateProfile(cred.user, { displayName: fullName.trim() });
      }
      setFirebaseUser(cred.user);
      setUser({
        uid: cred.user.uid,
        email: cred.user.email || email.trim(),
        displayName: fullName.trim() || cred.user.email || 'CRM User',
      });
    },
    [auth]
  );

  const logout = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
    setFirebaseUser(null);
    setUser(null);
  }, [auth]);

  const getToken = useCallback(async () => {
    const active = auth?.currentUser ?? firebaseUser;
    if (!active) return null;
    return active.getIdToken();
  }, [auth, firebaseUser]);

  const api = useMemo(() => createCrmApi(getToken), [getToken]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      firebaseConfigured: isFirebaseConfigured,
      login,
      register,
      logout,
      getToken,
      api,
    }),
    [user, loading, login, register, logout, getToken, api]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}

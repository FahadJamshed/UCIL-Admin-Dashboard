'use client';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as seed from '@/data/seed';
import { nowStamp } from '@/lib/format';
import { getSession } from '@/lib/auth';

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Row = Record<string, any>;

const initial = {
  electricians: seed.electricians as Row[],
  deleteRequests: seed.deleteRequests as Row[],
  categories: seed.categories as Row[],
  products: seed.products as Row[],
  qrBatches: seed.qrBatches as Row[],
  coilChecks: seed.coilChecks as Row[],
  rewardScans: seed.rewardScans as Row[],
  withdrawals: seed.withdrawals as Row[],
  ledger: seed.ledger as Row[],
  rankLevels: seed.rankLevels as Row[],
  xpRules: seed.xpRules as Row[],
  badges: seed.badges as Row[],
  xpHistory: seed.xpHistory as Row[],
  missions: seed.missions as Row[],
  missionParticipants: seed.missionParticipants as Row[],
  campaigns: seed.campaigns as Row[],
  dealers: seed.dealers as Row[],
  referrals: seed.referrals as Row[],
  notifications: seed.notifications as Row[],
  faqs: seed.support.faqs as Row[],
  activity: seed.activity as Row[],
  content: { contact: seed.support.contact, terms: seed.support.terms, privacy: seed.support.privacy } as Row,
  settings: seed.settings as Row,
};

type Data = typeof initial;
export type CollectionKey = { [K in keyof Data]: Data[K] extends Row[] ? K : never }[keyof Data];

export type Store = Data & {
  ready: boolean;
  add: (key: CollectionKey, item: Row) => void;
  update: (key: CollectionKey, id: string, changes: Row) => void;
  remove: (key: CollectionKey, id: string) => void;
  setCollection: (key: CollectionKey, rows: Row[]) => void;
  setSection: (key: 'settings' | 'content', section: string, changes: Row) => void;
  log: (text: string, kind?: string) => void;
  /** Posts a wallet ledger entry and moves the electrician's balance by `amount`. */
  postLedger: (entry: { electricianId: string; type: string; amount: number; reference: string; note?: string }) => void;
  /** Adds an XP history entry and moves the electrician's XP total and rank with it. */
  postXp: (entry: { electricianId: string; activity: string; xp: number; reference: string; note?: string }) => void;
  /** Sends an in-app notification to one electrician (Payment or Redemption only), in their app language. */
  notify: (electricianId: string, category: 'Payment' | 'Redemption', title: string, message: string) => void;
  /** Re-derives every electrician's rank from their XP (after rank levels change). */
  recalcRanks: () => void;
  /** Name of the logged-in admin, for audit trails. */
  adminName: () => string;
  person: (id: string) => Row | undefined;
  product: (id: string) => Row | undefined;
  nextId: (prefix: string) => string;
  reset: () => void;
};

const STORAGE_KEY = 'ucil-ustaad-admin-v2';
const adminName = () => getSession()?.name || 'Admin';
let seq = 0;
/** Unique id even when several records are created in the same millisecond. */
const uid = (prefix: string) => `${prefix}-${Date.now().toString().slice(-6)}${(seq++ % 100).toString().padStart(2, '0')}`;

/** Highest active rank whose minimum XP the total reaches. */
export function rankFor(levels: Row[], xp: number) {
  return [...levels].filter(r => r.status === 'Active' && Number(r.minXp) <= xp).sort((a, b) => b.minXp - a.minXp)[0]?.name;
}
const Ctx = createContext<Store | null>(null);

export function usePortal() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>(initial);
  const [ready, setReady] = useState(false);

  // Hydrate from localStorage, falling back to seed data for any missing or malformed key.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const stored = JSON.parse(saved);
        const merged: any = { ...initial };
        for (const k of Object.keys(initial) as (keyof Data)[]) {
          const base: any = initial[k];
          const v = stored?.[k];
          if (Array.isArray(base)) merged[k] = Array.isArray(v) ? v : base;
          else if (v && typeof v === 'object') {
            merged[k] = Object.fromEntries(Object.entries(base).map(([s, sv]) => [s, { ...(sv as Row), ...(v[s] || {}) }]));
          }
        }
        setData(merged);
      }
    } catch { /* storage unavailable — keep seed data */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* ignore */ }
  }, [data, ready]);

  const add = useCallback((key: CollectionKey, item: Row) =>
    setData(d => ({ ...d, [key]: [item, ...(d[key] as Row[])] })), []);
  const update = useCallback((key: CollectionKey, id: string, changes: Row) =>
    setData(d => ({ ...d, [key]: (d[key] as Row[]).map(r => (r.id === id ? { ...r, ...changes } : r)) })), []);
  const remove = useCallback((key: CollectionKey, id: string) =>
    setData(d => ({ ...d, [key]: (d[key] as Row[]).filter(r => r.id !== id) })), []);
  const setCollection = useCallback((key: CollectionKey, rows: Row[]) => setData(d => ({ ...d, [key]: rows })), []);
  const setSection = useCallback((key: 'settings' | 'content', section: string, changes: Row) =>
    setData(d => ({ ...d, [key]: { ...d[key], [section]: { ...(d[key] as Row)[section], ...changes } } })), []);
  const log = useCallback((text: string, kind = 'admin') =>
    setData(d => ({ ...d, activity: [{ id: uid('A'), date: nowStamp(), text, kind }, ...d.activity].slice(0, 80) })), []);
  const postLedger = useCallback((e: { electricianId: string; type: string; amount: number; reference: string; note?: string }) =>
    setData(d => ({
      ...d,
      ledger: [{ id: uid('TX'), date: nowStamp(), by: adminName(), note: '', ...e }, ...d.ledger],
      electricians: d.electricians.map(x => (x.id === e.electricianId
        ? { ...x, balance: Number(x.balance) + e.amount, lifetime: Number(x.lifetime) + (e.type === 'Withdrawal' || e.type === 'Withdrawal reversal' ? 0 : Math.max(0, e.amount)) }
        : x)),
    })), []);

  const postXp = useCallback((x: { electricianId: string; activity: string; xp: number; reference: string; note?: string }) =>
    setData(d => ({
      ...d,
      xpHistory: [{ id: uid('XP'), date: nowStamp(), ...x }, ...d.xpHistory],
      electricians: d.electricians.map(e => {
        if (e.id !== x.electricianId) return e;
        const xp = Math.max(0, Number(e.xp || 0) + x.xp);
        return { ...e, xp, rank: rankFor(d.rankLevels, xp) || e.rank };
      }),
    })), []);
  const notify = useCallback((electricianId: string, category: 'Payment' | 'Redemption', title: string, message: string) =>
    setData(d => ({
      ...d,
      notifications: [{
        id: uid('N'), category, title, message, audience: 'Specific electrician', target: electricianId,
        language: d.electricians.find(e => e.id === electricianId)?.language || 'Urdu', date: nowStamp(), status: 'Sent', recipients: 1,
      }, ...d.notifications],
    })), []);
  const recalcRanks = useCallback(() =>
    setData(d => ({ ...d, electricians: d.electricians.map(e => ({ ...e, rank: rankFor(d.rankLevels, Number(e.xp || 0)) || e.rank })) })), []);

  const value = useMemo<Store>(() => ({
    ...data,
    ready,
    add, update, remove, setCollection, setSection, log, postLedger, postXp, notify, recalcRanks, adminName,
    person: (id: string) => data.electricians.find(r => r.id === id),
    product: (id: string) => data.products.find(r => r.id === id),
    nextId: uid,
    reset: () => setData(initial),
  }), [data, ready, add, update, remove, setCollection, setSection, log, postLedger, postXp, notify, recalcRanks]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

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
  coilChecks: seed.coilChecks as Row[],
  rewardScans: seed.rewardScans as Row[],
  withdrawals: seed.withdrawals as Row[],
  ledger: seed.ledger as Row[],
  rankLevels: seed.rankLevels as Row[],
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
  /** True when the last save to browser storage failed (usually: storage full from large images). */
  storageFull: boolean;
  add: (key: CollectionKey, item: Row) => void;
  update: (key: CollectionKey, id: string, changes: Row) => void;
  remove: (key: CollectionKey, id: string) => void;
  setCollection: (key: CollectionKey, rows: Row[]) => void;
  setSection: (key: 'settings' | 'content', section: string, changes: Row) => void;
  log: (text: string, kind?: string) => void;
  /** Posts a wallet ledger entry (status defaults to Completed) and moves the electrician's balances the way the app does. Returns the entry id. */
  postLedger: (entry: LedgerInput) => string;
  /** Changes a ledger entry's status (e.g. Pending → Completed / Failed) and re-applies its effect on the balances. */
  setLedgerStatus: (txId: string, status: LedgerStatus, note?: string) => void;
  /** Adds an XP history entry and moves the electrician's XP total and rank with it. */
  postXp: (entry: { electricianId: string; activity: string; xp: number; reference: string; note?: string }) => void;
  /** Sends an in-app notification to one electrician (Payment or Redemption only). */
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

export type LedgerStatus = 'Completed' | 'Pending' | 'Failed';
export type LedgerInput = { electricianId: string; type: string; amount: number; reference: string; note?: string; status?: LedgerStatus };

/**
 * How one ledger entry affects an electrician's balances. Same rules as the app's wallet:
 * available = completed entries + pending debits (reserved), pending = pending credits, lifetime = completed credits.
 */
function effect(t: Row) {
  const amt = Number(t.amount) || 0, st = t.status || 'Completed';
  return {
    balance: st === 'Completed' || (amt < 0 && st === 'Pending') ? amt : 0,
    pending: amt > 0 && st === 'Pending' ? amt : 0,
    lifetime: amt > 0 && st === 'Completed' ? amt : 0,
  };
}
const applyEffect = (e: Row, t: Row, sign: 1 | -1) => {
  const f = effect(t);
  return { ...e, balance: Number(e.balance || 0) + sign * f.balance, pending: Number(e.pending || 0) + sign * f.pending, lifetime: Number(e.lifetime || 0) + sign * f.lifetime };
};

const STORAGE_KEY = 'ucil-ustaad-admin-v3';
const adminName = () => getSession()?.name || 'Admin';

function normalizeScan(s: Row): Row {
  const status = s.status === 'Valid' || s.status === 'Credited' || s.review === 'Approved' ? 'Valid' : 'Invalid';
  const rest = { ...s };
  delete rest.review;
  delete rest.reviewNote;
  delete rest.reviewedAt;
  delete rest.ledgerId;
  delete rest.batchId;
  return {
    ...rest,
    status,
    cash: status === 'Valid' ? Number(s.cash || 0) : 0,
    xp: status === 'Valid' ? Number(s.xp || 0) : 0,
    reason: s.reason === 'Code from a batch with a print fault' ? 'Code failed verification in UCIL system' : s.reason,
  };
}

function normalizeNotification(n: Row): Row {
  return typeof n.status === 'string' && n.status.startsWith('Not sent')
    ? { ...n, status: 'Sent', recipients: Math.max(1, Number(n.recipients || 0)) }
    : n;
}

function normalizeFaq(f: Row): Row {
  const fresh = (seed.support.faqs as Row[]).find(x => x.id === f.id);
  if (!fresh) return f;
  if (
    /damaged/i.test(String(f.question || '') + String(f.answer || '')) ||
    String(f.answer || '').includes('دستی طور پر') ||
    String(f.answer || '').includes('Asal ki Pehchan Krn')
  ) {
    return fresh;
  }
  return f;
}

function normalizeMission(m: Row): Row {
  const fresh = (seed.missions as Row[]).find(x => x.id === m.id);
  if (fresh && m.id === 'mis-calc-estimate' && (/calculator|cable cost/i.test(String(m.title || '') + String(m.description || '') + String(m.action || '')))) {
    return { ...m, ...fresh, status: m.status || fresh.status };
  }
  return m;
}

function normalizeActivity(a: Row): Row {
  return typeof a.text === 'string' && a.text.includes('auto-flagged as suspicious')
    ? { ...a, text: a.text.replace('auto-flagged as suspicious', 'marked invalid') }
    : a;
}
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
  const [storageFull, setStorageFull] = useState(false);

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
          if (Array.isArray(base)) {
            if (Array.isArray(v)) {
              merged[k] = k === 'rewardScans'
                ? v.map(normalizeScan)
                : k === 'notifications'
                  ? v.filter((n: Row) => n.title !== 'Code under review').map(normalizeNotification)
                  : k === 'faqs'
                    ? v.map(normalizeFaq)
                    : k === 'missions'
                      ? v.map(normalizeMission)
                      : k === 'withdrawals'
                        ? v.map((w: Row) => w.id === 'WDR-8779' ? { ...w, history: Array.isArray(w.history) ? w.history.map((h: Row) => typeof h.note === 'string' && h.note.includes('suspicious scans') ? { ...h, note: 'Account blocked for repeated invalid scans. Amount returned to wallet.' } : h) : w.history } : w)
                        : k === 'rankLevels'
                          ? (v.some((r: Row) => ['Starter Ustaad', 'Bronze Ustaad', 'Silver Ustaad', 'Gold Ustaad', 'Platinum Ustaad'].includes(r.name)) ? base : v)
                          : k === 'xpHistory'
                            ? v.map((x: Row) => x.id === 'XP-9841' && x.note === 'Damaged code compensation' ? { ...x, note: 'Promotional bonus adjustment' } : x)
                            : k === 'activity'
                              ? v.map(normalizeActivity)
                              : v;
            } else {
              merged[k] = base;
            }
          }
          else if (v && typeof v === 'object') {
            merged[k] = Object.fromEntries(Object.entries(base).map(([s, sv]) => [s, { ...(sv as Row), ...(v[s] || {}) }]));
          }
        }
        // Reconcile pre-audit legacy wallet ledger / electrician balances when migrating old browser storage.
        const hasLegacyPendingScan = Array.isArray(merged.ledger) && merged.ledger.some((t: Row) => t.reference === 'RS-98307' && t.status === 'Pending');
        const needsSeedWalletSync = Array.isArray(merged.ledger) && (hasLegacyPendingScan || !merged.ledger.some((t: Row) => String(t.reference || '').startsWith('COIL-HIST-')));
        if (needsSeedWalletSync) {
          const seedLedgerById = new Map((seed.ledger as Row[]).map(t => [t.id, t]));
          const customLedger = (merged.ledger as Row[]).filter(t => !(t.reference === 'RS-98307' && t.status === 'Pending') && !seedLedgerById.has(t.id));
          merged.ledger = [...customLedger, ...(seed.ledger as Row[])];
          const seedElsById = new Map((seed.electricians as Row[]).map(e => [e.id, e]));
          const customEls = (merged.electricians as Row[]).filter(e => !seedElsById.has(e.id));
          const updatedSeedEls = (merged.electricians as Row[]).filter(e => seedElsById.has(e.id)).map(e => {
            const baseEl = seedElsById.get(e.id)!;
            return { ...e, balance: baseEl.balance, pending: baseEl.pending, lifetime: baseEl.lifetime, statusNote: e.statusNote === 'Repeated duplicate and suspicious scans' ? 'Repeated invalid scan attempts' : e.statusNote };
          });
          merged.electricians = [...customEls, ...updatedSeedEls];
        }
        if (merged.settings?.qr) delete merged.settings.qr.allowDamagedReview;
        if (merged.settings?.calculator) merged.settings.calculator.discountCapEnabled = true;
        if (merged.content?.contact?.helpline === '0800-82450') {
          merged.content.contact = { ...merged.content.contact, ...initial.content.contact };
        }
        if (Array.isArray(merged.electricians) && Array.isArray(merged.rankLevels)) {
          merged.electricians = merged.electricians.map((e: Row) => {
            const clean = { ...e };
            delete clean.notificationPrefs;
            if (clean.statusNote === 'Repeated duplicate and suspicious scans') clean.statusNote = 'Repeated invalid scan attempts';
            const pendingCredits = Array.isArray(merged.ledger)
              ? merged.ledger.filter((t: Row) => t.electricianId === clean.id && t.status === 'Pending' && Number(t.amount) > 0).reduce((s: number, t: Row) => s + Number(t.amount), 0)
              : 0;
            return { ...clean, pending: pendingCredits, rank: rankFor(merged.rankLevels, Number(clean.xp || 0)) || clean.rank };
          });
        }
        setData(merged);
      }
    } catch { /* storage unavailable — keep seed data */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); setStorageFull(false); } catch { setStorageFull(true); }
  }, [data, ready]);

  const add = useCallback((key: CollectionKey, item: Row) =>
    setData(d => ({ ...d, [key]: [key === 'rewardScans' ? normalizeScan(item) : item, ...(d[key] as Row[])] })), []);
  const update = useCallback((key: CollectionKey, id: string, changes: Row) =>
    setData(d => ({ ...d, [key]: (d[key] as Row[]).map(r => (r.id === id ? (key === 'rewardScans' ? normalizeScan({ ...r, ...changes }) : { ...r, ...changes }) : r)) })), []);
  const remove = useCallback((key: CollectionKey, id: string) =>
    setData(d => ({ ...d, [key]: (d[key] as Row[]).filter(r => r.id !== id) })), []);
  const setCollection = useCallback((key: CollectionKey, rows: Row[]) => setData(d => ({ ...d, [key]: rows })), []);
  const setSection = useCallback((key: 'settings' | 'content', section: string, changes: Row) =>
    setData(d => ({ ...d, [key]: { ...d[key], [section]: { ...(d[key] as Row)[section], ...changes } } })), []);
  const log = useCallback((text: string, kind = 'admin') =>
    setData(d => ({ ...d, activity: [{ id: uid('A'), date: nowStamp(), text, kind }, ...d.activity].slice(0, 80) })), []);
  const postLedger = useCallback((e: LedgerInput) => {
    const id = uid('TX');
    const tx = { id, date: nowStamp(), by: adminName(), note: '', status: 'Completed', ...e };
    setData(d => ({
      ...d,
      ledger: [tx, ...d.ledger],
      electricians: d.electricians.map(x => (x.id === e.electricianId ? applyEffect(x, tx, 1) : x)),
    }));
    return id;
  }, []);
  const setLedgerStatus = useCallback((txId: string, status: LedgerStatus, note?: string) =>
    setData(d => {
      const old = d.ledger.find(t => t.id === txId);
      if (!old || old.status === status) return d;
      const next = { ...old, status, note: note ?? old.note };
      return {
        ...d,
        ledger: d.ledger.map(t => (t.id === txId ? next : t)),
        electricians: d.electricians.map(x => (x.id === old.electricianId ? applyEffect(applyEffect(x, old, -1), next, 1) : x)),
      };
    }), []);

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
        id: uid('N'), category, title, message, audience: 'Specific electrician', target: electricianId, language: 'English', date: nowStamp(),
        status: 'Sent', recipients: 1, read: false,
      }, ...d.notifications],
    })), []);
  const recalcRanks = useCallback(() =>
    setData(d => ({ ...d, electricians: d.electricians.map(e => ({ ...e, rank: rankFor(d.rankLevels, Number(e.xp || 0)) || e.rank })) })), []);

  const value = useMemo<Store>(() => ({
    ...data,
    ready,
    storageFull,
    add, update, remove, setCollection, setSection, log, postLedger, setLedgerStatus, postXp, notify, recalcRanks, adminName,
    person: (id: string) => data.electricians.find(r => r.id === id),
    product: (id: string) => data.products.find(r => r.id === id),
    nextId: uid,
    reset: () => setData(initial),
  }), [data, ready, storageFull, add, update, remove, setCollection, setSection, log, postLedger, setLedgerStatus, postXp, notify, recalcRanks]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

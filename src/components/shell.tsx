'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Bell, ChevronLeft, ChevronRight, Menu, Search } from 'lucide-react';
import { NAV } from '@/lib/nav';
import { usePortal } from './portal-provider';
import { ToastProvider } from './ui';

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '/dashboard';
  const data = usePortal();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [q, setQ] = useState('');
  const [bell, setBell] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const current = NAV.find(n => path === n.href || path.startsWith(n.href + '/')) || NAV[0];

  // Badge counts shown beside sidebar items — only for queues that need admin action.
  const counts: Record<string, number> = {
    '/wallet': data.withdrawals.filter(w => ['Pending', 'On Hold'].includes(w.status)).length,
    '/coil-verification': data.rewardScans.filter(s => s.review === 'Pending review').length + data.coilChecks.filter(c => c.reported && c.reportStatus !== 'Resolved').length,
    '/electricians': data.electricians.filter(e => e.verification === 'Pending').length + data.deleteRequests.filter(r => r.status === 'Pending').length,
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchRef.current?.focus(); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  useEffect(() => { setMobile(false); setBell(false); }, [path]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    const hit = (...v: unknown[]) => v.some(x => String(x ?? '').toLowerCase().includes(s));
    return [
      ...data.electricians.filter(e => hit(e.name, e.id, e.phone, e.city)).map(e => ({ t: e.name, d: `Electrician · ${e.id} · ${e.city}`, h: `/electricians/${e.id}` })),
      ...data.withdrawals.filter(w => hit(w.id)).map(w => ({ t: w.id, d: 'Withdrawal request', h: `/wallet/withdrawals/${w.id}` })),
      ...data.products.filter(p => hit(p.name, p.sku)).map(p => ({ t: p.name, d: `Product · ${p.sku}`, h: `/products/${p.id}` })),
      ...data.rewardScans.filter(r => hit(r.code, r.id)).map(r => ({ t: r.code, d: `Reward scan · ${r.status}`, h: `/coil-verification?tab=reward-scans&open=${r.id}` })),
      ...data.coilChecks.filter(c => hit(c.serial, c.id)).map(c => ({ t: c.serial, d: `Coil check · ${c.result}`, h: `/coil-verification?open=${c.id}` })),
      ...data.missions.filter(m => hit(m.title, m.id)).map(m => ({ t: m.title, d: `Mission · ${m.status}`, h: `/missions/${m.id}` })),
      ...data.qrBatches.filter(b => hit(b.name, b.id)).map(b => ({ t: b.name, d: `QR batch · ${b.id}`, h: `/coil-verification/batches/${b.id}` })),
      ...data.dealers.filter(d => hit(d.name, d.city)).map(d => ({ t: d.name, d: `Dealer · ${d.city}`, h: `/dealers?open=${d.id}` })),
      ...data.campaigns.filter(c => hit(c.title)).map(c => ({ t: c.title, d: `Campaign · ${c.status}`, h: `/campaigns/${c.id}` })),
    ].slice(0, 8);
  }, [q, data]);

  const alerts = [
    { n: counts['/wallet'], t: 'withdrawal requests awaiting action', h: '/wallet' },
    { n: data.rewardScans.filter(s => s.review === 'Pending review').length, t: 'scans pending review', h: '/coil-verification?tab=flagged-review' },
    { n: data.coilChecks.filter(c => c.reported && c.reportStatus !== 'Resolved').length, t: 'open fake coil reports', h: '/coil-verification' },
    { n: data.electricians.filter(e => e.verification === 'Pending').length, t: 'electricians pending verification', h: '/electricians?tab=pending-verification' },
    { n: data.deleteRequests.filter(r => r.status === 'Pending').length, t: 'account deletion requests', h: '/electricians?tab=deletion-requests' },
  ].filter(a => a.n > 0);

  return (
    <ToastProvider>
      <div className="app-shell">
        <aside className={`sidebar${collapsed ? ' collapsed' : ''}${mobile ? ' mobile-open' : ''}`}>
          <Link href="/dashboard" className="brand">
            <Image src="/logo.webp" alt="Universal Cables" width={176} height={55} priority />
            <span>USTAAD ADMIN</span>
          </Link>
          <nav aria-label="Main">
            {NAV.map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href} title={collapsed ? label : undefined} className={`nav-link${current.href === href ? ' selected' : ''}`}>
                <Icon size={18} /><span>{label}</span>
                {counts[href] > 0 && <em className="nav-count">{counts[href]}</em>}
              </Link>
            ))}
          </nav>
          <button className="collapse" onClick={() => setCollapsed(c => !c)}>
            <ChevronLeft size={16} className={collapsed ? 'flip' : ''} /><span>Collapse</span>
          </button>
        </aside>
        {mobile && <div className="scrim" onClick={() => setMobile(false)} />}

        <main className="main">
          <header className="topbar">
            <div className="top-left">
              <button className="icon-btn mobile-menu" aria-label="Open menu" onClick={() => setMobile(true)}><Menu size={19} /></button>
              <div className="crumb"><span>Admin</span><ChevronRight size={14} /><b>{current.label}</b></div>
            </div>
            <div className="top-right">
              <div className="global-search">
                <Search size={15} />
                <input ref={searchRef} placeholder="Search electricians, codes, withdrawals…" value={q} onChange={e => setQ(e.target.value)} onBlur={() => setTimeout(() => setQ(''), 150)} />
                <kbd>⌘K</kbd>
                {q.trim().length >= 2 && (
                  <div className="pop search-pop">
                    {results.length ? results.map((r, i) => (
                      <Link key={i} href={r.h} onClick={() => setQ('')}><span><b>{r.t}</b><small>{r.d}</small></span><ArrowRight size={14} /></Link>
                    )) : <p className="pop-empty">No matches for “{q}”.</p>}
                  </div>
                )}
              </div>
              <div className="bell-wrap">
                <button className="icon-btn bordered" aria-label="Pending actions" onClick={() => setBell(b => !b)}><Bell size={17} />{alerts.length > 0 && <i className="dot" />}</button>
                {bell && (
                  <div className="pop bell-pop">
                    <b className="pop-title">Needs attention</b>
                    {alerts.length ? alerts.map(a => <Link key={a.h + a.t} href={a.h}><strong>{a.n}</strong><span>{a.t}</span><ArrowRight size={14} /></Link>) : <p className="pop-empty">You’re all caught up.</p>}
                  </div>
                )}
              </div>
              <div className="profile"><span className="admin-avatar">SA</span><span className="profile-text"><b>Sarah Ahmed</b><small>Administrator</small></span></div>
            </div>
          </header>
          <div className="content">{data.ready ? children : <div className="loading" aria-busy="true" />}</div>
          <footer className="footer"><span>© 2026 Universal Cables Industries Limited</span><span>UCIL Ustaad Admin · demo data stored in this browser</span></footer>
        </main>
      </div>
    </ToastProvider>
  );
}

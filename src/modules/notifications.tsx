'use client';
import { useMemo, useState } from 'react';
import { Info, Send } from 'lucide-react';
import { usePortal } from '@/components/portal-provider';
import { Btn, Card, Field, FilterSelect, PageHead, SearchBox, Status, Table, Tabs, Toolbar, matches, usePaged, useTab, useToast } from '@/components/ui';
import { nowStamp, num } from '@/lib/format';

const TABS = ['Notification History', 'Create Notification'];
// The app only shows payment and redemption notifications, and electricians can mute either type.
const CATEGORIES = ['Payment', 'Redemption'];
const prefKey = (c: string) => (c === 'Payment' ? 'payments' : 'redemptions');

export default function Notifications() {
  const [tab, setTab] = useTab(TABS);
  return (
    <>
      <PageHead title="Notifications" sub="Payment and redemption alerts in the app’s Notifications screen. Tapping one opens the electrician’s Wallet." />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'Notification History' ? <History /> : <Create onSent={() => setTab('Notification History')} />}
    </>
  );
}

function History() {
  const d = usePortal();
  const [q, setQ] = useState(''), [cat, setCat] = useState('');
  const rows = useMemo(() => d.notifications.filter(n => (!cat || n.category === cat) && matches(n, q)), [d.notifications, q, cat]);
  const { shown, pager } = usePaged(rows, 10, [q, cat]);
  return (
    <Card>
      <Toolbar>
        <SearchBox value={q} onChange={setQ} placeholder="Search title or message…" />
        <FilterSelect label="Payments & redemptions" value={cat} onChange={setCat} options={CATEGORIES} />
        <span className="toolbar-spacer" /><small className="muted">Includes automatic alerts for withdrawals, reviewed scans, referral and prize credits.</small>
      </Toolbar>
      <Table headers={['Notification', 'Type', 'Audience', 'Sent', 'Recipients', 'Delivery', 'Read']}>
        {shown.map(n => (
          <tr key={n.id}>
            <td className="wrap"><b>{n.title}</b><small className="subcell">{n.message}</small></td>
            <td><span className="tag">{n.category}</span></td>
            <td>{n.audience === 'Specific electrician' ? d.person(n.target)?.name || n.target : n.audience === 'Rank' ? `${n.target} rank` : n.audience === 'City' ? `${n.target}` : n.audience}</td>
            <td>{n.date}</td><td>{num(n.recipients)}</td><td><Status>{n.status}</Status></td>
            <td>{n.audience === 'Specific electrician' ? (n.read ? 'Read' : <span className="muted">Unread</span>) : '—'}</td>
          </tr>
        ))}
      </Table>
      {pager}
    </Card>
  );
}

function Create({ onSent }: { onSent: () => void }) {
  const d = usePortal(), toast = useToast();
  const [f, setF] = useState({ category: 'Payment', title: '', message: '', audience: 'All electricians', target: '', language: 'English' });
  const [err, setErr] = useState('');
  const audience = d.electricians.filter(e => e.status === 'Active' && (
    f.audience === 'All electricians' ? true : f.audience === 'Specific electrician' ? e.id === f.target : f.audience === 'Rank' ? e.rank === f.target : e.city === f.target));
  const muted = audience.filter(e => e.notificationPrefs?.[prefKey(f.category)] === false).length;
  const recipients = audience.length - muted;
  const send = () => {
    if (!f.title.trim() || !f.message.trim()) return setErr('Title and message are required.');
    if (f.audience !== 'All electricians' && !f.target) return setErr('Choose who should receive this notification.');
    if (!recipients) return setErr(audience.length ? `Everyone in this audience has muted ${f.category.toLowerCase()} updates.` : 'No active electricians match this audience.');
    d.add('notifications', { ...f, id: d.nextId('N'), title: f.title.trim(), message: f.message.trim(), date: nowStamp(), status: 'Sent', recipients, read: false });
    d.log(`Sent ${f.category.toLowerCase()} notification “${f.title.trim()}”`);
    toast(`Sent to ${num(recipients)} electrician${recipients === 1 ? '' : 's'}`);
    onSent();
  };
  return (
    <div className="split">
      <Card title="New notification">
        <div className="form-grid">
          <Field label="Type"><select className="input" value={f.category} onChange={e => setF({ ...f, category: e.target.value })}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Message language"><select className="input" value={f.language} onChange={e => setF({ ...f, language: e.target.value })}><option>English</option><option>Urdu</option></select></Field>
          <Field label="Audience"><select className="input" value={f.audience} onChange={e => setF({ ...f, audience: e.target.value, target: '' })}><option>All electricians</option><option>City</option><option>Rank</option><option>Specific electrician</option></select></Field>
          {f.audience === 'City' && <Field label="City"><select className="input" value={f.target} onChange={e => setF({ ...f, target: e.target.value })}><option value="">Select city</option>{[...new Set(d.electricians.map(e => e.city))].sort().map(c => <option key={c}>{c}</option>)}</select></Field>}
          {f.audience === 'Rank' && <Field label="Rank"><select className="input" value={f.target} onChange={e => setF({ ...f, target: e.target.value })}><option value="">Select rank</option>{d.rankLevels.map(r => <option key={r.id}>{r.name}</option>)}</select></Field>}
          {f.audience === 'Specific electrician' && <Field label="Electrician"><select className="input" value={f.target} onChange={e => setF({ ...f, target: e.target.value })}><option value="">Select electrician</option>{d.electricians.filter(e => e.status === 'Active').map(e => <option key={e.id} value={e.id}>{e.name} — {e.id}</option>)}</select></Field>}
          <Field label="Title" full><input className="input" maxLength={60} dir={f.language === 'Urdu' ? 'rtl' : 'ltr'} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field>
          <Field label={`Message (${f.message.length}/180)`} full><textarea className="input" rows={4} maxLength={180} dir={f.language === 'Urdu' ? 'rtl' : 'ltr'} value={f.message} onChange={e => setF({ ...f, message: e.target.value })} /></Field>
        </div>
        {err && <p className="error-msg">{err}</p>}
        <div className="form-actions"><span className="muted">{num(recipients)} recipient{recipients === 1 ? '' : 's'}{muted ? ` · ${muted} muted ${f.category.toLowerCase()} updates` : ''}</span><Btn icon={Send} onClick={send}>Send notification</Btn></div>
      </Card>
      <Card title="Preview">
        <div className="phone-preview"><div className="phone-message" dir={f.language === 'Urdu' ? 'rtl' : 'ltr'}><span className="phone-logo">U</span><div><b>{f.title || 'Notification title'}</b><small>UCIL Ustaad · now</small></div><p>{f.message || 'Your message will appear here.'}</p></div></div>
        <div className="callout info"><Info size={16} /><span>Electricians who turned off “{f.category === 'Payment' ? 'Payment Updates' : 'Redemption Updates'}” in the app’s Notification Settings will not receive this. Push notifications need a push service on the backend; until then alerts appear in the in-app list.</span></div>
      </Card>
    </div>
  );
}

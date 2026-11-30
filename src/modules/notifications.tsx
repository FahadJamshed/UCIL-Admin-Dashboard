'use client';
import { useMemo, useState } from 'react';
import { Info, Send } from 'lucide-react';
import { usePortal } from '@/components/portal-provider';
import { Btn, Card, Field, FilterSelect, PageHead, SearchBox, Status, Table, Tabs, Toolbar, matches, usePaged, useTab, useToast } from '@/components/ui';
import { nowStamp, num } from '@/lib/format';

const TABS = ['Notification History', 'Create Notification'];
// The mobile app only supports payment and redemption notifications.
const CATEGORIES = ['Payment', 'Redemption'];

export default function Notifications() {
  const [tab, setTab] = useTab(TABS);
  return (
    <>
      <PageHead title="Notifications" sub="Push notifications for payments and redemptions — the two notification types supported by the app." />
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
        <span className="toolbar-spacer" /><small className="muted">Includes automatic notifications sent when withdrawals are paid or rejected.</small>
      </Toolbar>
      <Table headers={['Notification', 'Type', 'Audience', 'Language', 'Sent', 'Recipients', 'Status']}>
        {shown.map(n => (
          <tr key={n.id}>
            <td className="wrap"><b>{n.title}</b><small className="subcell">{n.message}</small></td>
            <td><span className="tag">{n.category}</span></td>
            <td>{n.audience === 'Specific electrician' ? d.person(n.target)?.name || n.target : n.audience}</td>
            <td>{n.language}</td><td>{n.date}</td><td>{num(n.recipients)}</td><td><Status>{n.status}</Status></td>
          </tr>
        ))}
      </Table>
      {pager}
    </Card>
  );
}

function Create({ onSent }: { onSent: () => void }) {
  const d = usePortal(), toast = useToast();
  const [f, setF] = useState({ category: 'Payment', title: '', message: '', audience: 'All electricians', target: '', language: 'Urdu' });
  const [err, setErr] = useState('');
  const recipients = f.audience === 'All electricians' ? d.electricians.filter(e => e.status === 'Active').length
    : f.audience === 'Specific electrician' ? (f.target ? 1 : 0)
    : d.electricians.filter(e => e.status === 'Active' && e.rank === f.target).length;
  const send = () => {
    if (!f.title.trim() || !f.message.trim()) return setErr('Title and message are required.');
    if (f.audience !== 'All electricians' && !f.target) return setErr('Choose who should receive this notification.');
    if (!recipients) return setErr('No active electricians match this audience.');
    d.add('notifications', { ...f, id: d.nextId('N'), title: f.title.trim(), message: f.message.trim(), date: nowStamp(), status: 'Sent', recipients });
    d.log(`Sent ${f.category.toLowerCase()} notification “${f.title.trim()}”`);
    toast(`Sent to ${num(recipients)} electrician${recipients === 1 ? '' : 's'}`);
    onSent();
  };
  return (
    <div className="split">
      <Card title="New notification">
        <div className="form-grid">
          <Field label="Type"><select className="input" value={f.category} onChange={e => setF({ ...f, category: e.target.value })}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Language"><select className="input" value={f.language} onChange={e => setF({ ...f, language: e.target.value })}><option>Urdu</option><option>English</option></select></Field>
          <Field label="Audience"><select className="input" value={f.audience} onChange={e => setF({ ...f, audience: e.target.value, target: '' })}><option>All electricians</option><option>Rank</option><option>Specific electrician</option></select></Field>
          {f.audience === 'Rank' && <Field label="Rank"><select className="input" value={f.target} onChange={e => setF({ ...f, target: e.target.value })}><option value="">Select rank</option>{d.rankLevels.map(r => <option key={r.id}>{r.name}</option>)}</select></Field>}
          {f.audience === 'Specific electrician' && <Field label="Electrician"><select className="input" value={f.target} onChange={e => setF({ ...f, target: e.target.value })}><option value="">Select electrician</option>{d.electricians.filter(e => e.status === 'Active').map(e => <option key={e.id} value={e.id}>{e.name} — {e.id}</option>)}</select></Field>}
          <Field label="Title" full><input className="input" maxLength={60} dir={f.language === 'Urdu' ? 'auto' : 'ltr'} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field>
          <Field label={`Message (${f.message.length}/180)`} full><textarea className="input" rows={4} maxLength={180} dir={f.language === 'Urdu' ? 'auto' : 'ltr'} value={f.message} onChange={e => setF({ ...f, message: e.target.value })} /></Field>
        </div>
        {err && <p className="error-msg">{err}</p>}
        <div className="form-actions"><span className="muted">{num(recipients)} recipient{recipients === 1 ? '' : 's'}</span><Btn icon={Send} onClick={send}>Send notification</Btn></div>
      </Card>
      <Card title="Preview">
        <div className="phone-preview"><div className="phone-message"><span className="phone-logo">U</span><div><b>{f.title || 'Notification title'}</b><small>UCIL Ustaad · now</small></div><p>{f.message || 'Your message will appear here.'}</p></div></div>
        <div className="callout info"><Info size={16} /><span>Payment notifications cover withdrawals and wallet credits. Redemption notifications cover QR / scratch-code rewards and prizes.</span></div>
      </Card>
    </div>
  );
}

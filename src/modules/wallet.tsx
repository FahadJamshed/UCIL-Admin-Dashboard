'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Banknote, Clock, Download, Loader } from 'lucide-react';
import { usePortal } from '@/components/portal-provider';
import {
  Btn, Card, Field, FilterSelect, PageHead, PersonCell, SearchBox, Status, Table, Tabs, Toolbar, matches, useOpenRedirect, usePaged, useTab, useToast,
} from '@/components/ui';
import { downloadCsv, rs } from '@/lib/format';

const TABS = ['Withdrawal Requests', 'Wallet Ledger', 'Manual Adjustments'];
const STATUSES = ['Pending', 'On Hold', 'Approved', 'Processing', 'Paid', 'Rejected'];

export default function Wallet() {
  const d = usePortal();
  const [tab, setTab] = useTab(TABS);
  useOpenRedirect('/wallet/withdrawals');
  const pending = d.withdrawals.filter(x => ['Pending', 'On Hold'].includes(x.status)).length;
  return (
    <>
      <PageHead title="Wallet & Withdrawals" sub="Review payout requests, track every wallet movement and post manual adjustments. Payouts are sent manually outside the portal." />
      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ 'Withdrawal Requests': pending }} />
      {tab === 'Withdrawal Requests' && <Requests />}
      {tab === 'Wallet Ledger' && <Ledger />}
      {tab === 'Manual Adjustments' && <Adjustments />}
    </>
  );
}

function Requests() {
  const d = usePortal();
  const router = useRouter();
  const [status, setStatus] = useState('Needs action'), [method, setMethod] = useState(''), [q, setQ] = useState('');
  const rows = useMemo(() => d.withdrawals.filter(w => (status === 'All' || (status === 'Needs action' ? ['Pending', 'On Hold'].includes(w.status) : w.status === status)) && (!method || w.method === method) && matches({ ...w, name: d.person(w.electricianId)?.name }, q)), [d, status, method, q]);
  const { shown, pager } = usePaged(rows, 10, [status, method, q]);
  const sum = (s: string[]) => d.withdrawals.filter(w => s.includes(w.status)).reduce((n, w) => n + w.amount, 0);
  return (
    <>
      <div className="stat-strip">
        <div><Clock size={16} className="wait" /><b>{rs(sum(['Pending', 'On Hold']))}</b><span>Awaiting review</span></div>
        <div><Loader size={16} className="wait" /><b>{rs(sum(['Approved', 'Processing']))}</b><span>Approved, not yet paid</span></div>
        <div><Banknote size={16} className="good" /><b>{rs(sum(['Paid']))}</b><span>Paid out</span></div>
      </div>
      <Card>
        <div className="chips">{['Needs action', 'All', ...STATUSES].map(s => <button key={s} className={status === s ? 'active' : ''} onClick={() => setStatus(s)}>{s} <span>{s === 'All' ? d.withdrawals.length : s === 'Needs action' ? d.withdrawals.filter(w => ['Pending', 'On Hold'].includes(w.status)).length : d.withdrawals.filter(w => w.status === s).length}</span></button>)}</div>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder="Search request ID or electrician…" />
          <FilterSelect label="All methods" value={method} onChange={setMethod} options={['JazzCash', 'EasyPaisa', 'Bank transfer']} />
        </Toolbar>
        <Table headers={['Request', 'Electrician', 'Amount', 'Method', 'Account', 'Requested', 'Status']} empty="No withdrawal requests in this view.">
          {shown.map(w => {
            const e = d.person(w.electricianId);
            return (
              <tr key={w.id} className="clickable" onClick={() => router.push(`/wallet/withdrawals/${w.id}`)}>
                <td className="mono">{w.id}</td>
                <td><PersonCell name={e?.name || w.electricianId} sub={`Balance ${rs(e?.balance || 0)}`} /></td>
                <td><b>{rs(w.amount)}</b></td><td>{w.method}</td><td className="mono">{w.account}</td><td>{w.date}</td><td><Status>{w.status}</Status></td>
              </tr>
            );
          })}
        </Table>
        {pager}
      </Card>
    </>
  );
}

function Ledger() {
  const d = usePortal();
  const [q, setQ] = useState(''), [type, setType] = useState('');
  const rows = useMemo(() => d.ledger.filter(t => (!type || t.type === type) && matches({ ...t, name: d.person(t.electricianId)?.name }, q)), [d, q, type]);
  const { shown, pager } = usePaged(rows, 12, [q, type]);
  const exportCsv = () => downloadCsv('wallet-ledger.csv', ['Txn', 'Date', 'Electrician', 'Type', 'Reference', 'Amount', 'Note', 'By'], rows.map(t => [t.id, t.date, t.electricianId, t.type, t.reference, t.amount, t.note, t.by]));
  return (
    <Card>
      <Toolbar>
        <SearchBox value={q} onChange={setQ} placeholder="Search transaction, reference, electrician…" />
        <FilterSelect label="All types" value={type} onChange={setType} options={['Scan reward', 'Mission reward', 'Campaign reward', 'Referral reward', 'Withdrawal', 'Withdrawal reversal', 'Manual credit', 'Manual debit']} />
        <span className="toolbar-spacer" />
        <Btn variant="secondary" icon={Download} onClick={exportCsv}>Export</Btn>
      </Toolbar>
      <Table headers={['Transaction', 'Date', 'Electrician', 'Type', 'Reference', 'Note', 'By', 'Amount']}>
        {shown.map(t => (
          <tr key={t.id}>
            <td className="mono">{t.id}</td><td>{t.date}</td><td><Link className="row-link" href={`/electricians/${t.electricianId}`}>{d.person(t.electricianId)?.name || t.electricianId}</Link></td><td>{t.type}</td>
            <td className="mono">{t.reference}</td><td className="wrap">{t.note || '—'}</td><td>{t.by}</td>
            <td className={t.amount < 0 ? 'negative' : 'positive-amount'}>{t.amount < 0 ? '−' : '+'}{rs(Math.abs(t.amount))}</td>
          </tr>
        ))}
      </Table>
      {pager}
    </Card>
  );
}

function Adjustments() {
  const d = usePortal(), toast = useToast();
  const preset = useSearchParams().get('electrician') || '';
  const [f, setF] = useState({ electricianId: d.person(preset) ? preset : '', kind: 'Manual credit', amount: '', reason: '' });
  const [err, setErr] = useState('');
  const e = d.person(f.electricianId);
  const history = d.ledger.filter(t => t.type === 'Manual credit' || t.type === 'Manual debit');
  const submit = () => {
    const amt = Number(f.amount);
    if (!f.electricianId || !amt || amt <= 0) return setErr('Choose an electrician and enter a positive amount.');
    if (!f.reason.trim()) return setErr('A reason is required for every adjustment.');
    if (f.kind === 'Manual debit' && e && amt > e.balance) return setErr(`Debit cannot exceed the wallet balance (${rs(e.balance)}).`);
    const ref = `ADJ-${String(13 + history.length).padStart(4, '0')}`;
    d.postLedger({ electricianId: f.electricianId, type: f.kind, amount: f.kind === 'Manual debit' ? -amt : amt, reference: ref, note: f.reason.trim() });
    d.log(`${f.kind} of ${rs(amt)} for ${e?.name}`, 'wallet');
    toast(`${f.kind} of ${rs(amt)} posted`);
    setF({ electricianId: '', kind: 'Manual credit', amount: '', reason: '' }); setErr('');
  };
  return (
    <div className="split">
      <Card title="New adjustment">
        <div className="form-grid single">
          <Field label="Electrician"><select className="input" value={f.electricianId} onChange={x => setF({ ...f, electricianId: x.target.value })}><option value="">Select electrician</option>{d.electricians.filter(x => x.verification === 'Verified').map(x => <option key={x.id} value={x.id}>{x.name} — {x.id}</option>)}</select></Field>
          {e && <p className="card-note">Current balance: <b>{rs(e.balance)}</b></p>}
          <Field label="Type"><select className="input" value={f.kind} onChange={x => setF({ ...f, kind: x.target.value })}><option>Manual credit</option><option>Manual debit</option></select></Field>
          <Field label="Amount (Rs.)"><input className="input" type="number" min={1} value={f.amount} onChange={x => setF({ ...f, amount: x.target.value })} /></Field>
          <Field label="Reason" hint="Recorded permanently in the wallet ledger."><textarea className="input" rows={3} value={f.reason} onChange={x => setF({ ...f, reason: x.target.value })} /></Field>
        </div>
        {err && <p className="error-msg">{err}</p>}
        <div className="form-actions"><Btn onClick={submit}>Post adjustment</Btn></div>
      </Card>
      <Card title="Adjustment history">
        <Table headers={['Reference', 'Date', 'Electrician', 'Reason', 'By', 'Amount']} empty="No manual adjustments yet.">
          {history.map(t => (
            <tr key={t.id}>
              <td className="mono">{t.reference}</td><td>{t.date}</td><td>{d.person(t.electricianId)?.name}</td><td className="wrap">{t.note}</td><td>{t.by}</td>
              <td className={t.amount < 0 ? 'negative' : 'positive-amount'}>{t.amount < 0 ? '−' : '+'}{rs(Math.abs(t.amount))}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
}

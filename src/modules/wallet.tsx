'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Banknote, Clock, Download, Info, Loader } from 'lucide-react';
import { usePortal } from '@/components/portal-provider';
import {
  Btn, Card, Field, FilterSelect, PageHead, PersonCell, SearchBox, Status, Table, Tabs, Toolbar, matches, unique, useOpenRedirect, usePaged, useTab, useToast,
} from '@/components/ui';
import { downloadCsv, rs } from '@/lib/format';

const TABS = ['Withdrawal Requests', 'Wallet Ledger', 'Manual Adjustments'];
export const WITHDRAWAL_STATUSES = ['Pending review', 'On Hold', 'Approved', 'Processing', 'Paid', 'Rejected'];
export const NEEDS_ACTION = ['Pending review', 'On Hold'];
export const LEDGER_TYPES = ['QR reward', 'Scratch reward', 'Mission bonus', 'Referral bonus', 'Campaign bonus', 'Withdrawal', 'Manual credit', 'Manual debit'];
export const amountCell = (n: number) => <span className={n < 0 ? 'negative' : 'positive-amount'}>{n < 0 ? '−' : '+'}{rs(Math.abs(n))}</span>;

export default function Wallet() {
  const d = usePortal();
  const [tab, setTab] = useTab(TABS);
  useOpenRedirect('/wallet/withdrawals');
  const pending = d.withdrawals.filter(x => NEEDS_ACTION.includes(x.status)).length;
  return (
    <>
      <PageHead title="Wallet & Withdrawals" sub="Manual bank payout desk for redemption requests from the app, the PKR wallet ledger, and manual adjustments." />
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
  const [status, setStatus] = useState('Needs action'), [bank, setBank] = useState(''), [q, setQ] = useState('');
  const rows = useMemo(() => d.withdrawals.filter(w => (status === 'All' || (status === 'Needs action' ? NEEDS_ACTION.includes(w.status) : w.status === status)) && (!bank || w.bankName === bank) && matches({ ...w, name: d.person(w.electricianId)?.name }, q)), [d, status, bank, q]);
  const { shown, pager } = usePaged(rows, 10, [status, bank, q]);
  const sum = (s: string[]) => d.withdrawals.filter(w => s.includes(w.status)).reduce((n, w) => n + w.amount, 0);
  const count = (s: string) => (s === 'All' ? d.withdrawals.length : s === 'Needs action' ? d.withdrawals.filter(w => NEEDS_ACTION.includes(w.status)).length : d.withdrawals.filter(w => w.status === s).length);
  return (
    <>
      <div className="stat-strip">
        <div><Clock size={16} className="wait" /><b>{rs(sum(NEEDS_ACTION))}</b><span>Awaiting review (already reserved)</span></div>
        <div><Loader size={16} className="wait" /><b>{rs(sum(['Approved', 'Processing']))}</b><span>Approved, not yet paid</span></div>
        <div><Banknote size={16} className="good" /><b>{rs(sum(['Paid']))}</b><span>Paid out</span></div>
      </div>
      <Card>
        <div className="chips">{['Needs action', 'All', ...WITHDRAWAL_STATUSES].map(s => <button key={s} className={status === s ? 'active' : ''} onClick={() => setStatus(s)}>{s} <span>{count(s)}</span></button>)}</div>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder="Search request ID or electrician…" />
          <FilterSelect label="All banks" value={bank} onChange={setBank} options={unique(d.withdrawals, 'bankName')} />
        </Toolbar>
        <Table headers={['Request', 'Electrician', 'Amount', 'Bank account', 'Requested', 'Status']} empty="No withdrawal requests in this view.">
          {shown.map(w => {
            const e = d.person(w.electricianId);
            return (
              <tr key={w.id} className="clickable" onClick={() => router.push(`/wallet/withdrawals/${w.id}`)}>
                <td className="mono">{w.id}</td>
                <td><PersonCell name={e?.name || w.electricianId} sub={`Available ${rs(e?.balance || 0)}`} /></td>
                <td><b>{rs(w.amount)}</b></td><td>{w.bankName}<small className="subcell mono">{w.accountNumber}</small></td><td>{w.date}</td>
                <td><Status>{w.status}</Status>{w.status === 'On Hold' && <small className="subcell">App shows Pending Review</small>}</td>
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
  const [q, setQ] = useState(''), [type, setType] = useState(''), [status, setStatus] = useState('');
  const rows = useMemo(() => d.ledger.filter(t => (!type || t.type === type) && (!status || t.status === status) && matches({ ...t, name: d.person(t.electricianId)?.name }, q)), [d, q, type, status]);
  const { shown, pager } = usePaged(rows, 12, [q, type, status]);
  const exportCsv = () => downloadCsv('wallet-ledger.csv', ['Txn', 'Date', 'Electrician', 'Type', 'Status', 'Reference', 'Amount', 'Note', 'By'], rows.map(t => [t.id, t.date, t.electricianId, t.type, t.status, t.reference, t.amount, t.note, t.by]));
  return (
    <Card>
      <div className="callout info"><Info size={16} /><span>Same rules as the app wallet: <b>Completed</b> entries count toward the balance, <b>Pending</b> withdrawals are reserved straight away, <b>Pending</b> rewards show as pending balance, and <b>Failed</b> entries (rejected withdrawals) don’t count.</span></div>
      <Toolbar>
        <SearchBox value={q} onChange={setQ} placeholder="Search transaction, reference, electrician…" />
        <FilterSelect label="All types" value={type} onChange={setType} options={LEDGER_TYPES} />
        <FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Completed', 'Pending', 'Failed']} />
        <span className="toolbar-spacer" />
        <Btn variant="secondary" icon={Download} onClick={exportCsv}>Export</Btn>
      </Toolbar>
      <Table headers={['Transaction', 'Date', 'Electrician', 'Type', 'Reference', 'Note', 'Status', 'Amount']}>
        {shown.map(t => (
          <tr key={t.id}>
            <td className="mono">{t.id}</td><td>{t.date}</td><td><Link className="row-link" href={`/electricians/${t.electricianId}`}>{d.person(t.electricianId)?.name || t.electricianId}</Link></td><td>{t.type}</td>
            <td className="mono">{t.reference}</td><td className="wrap">{t.note || '—'}<small className="subcell">by {t.by}</small></td><td><Status>{t.status || 'Completed'}</Status></td>
            <td className={t.status === 'Failed' ? 'struck' : ''}>{amountCell(t.amount)}</td>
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
    if (f.kind === 'Manual debit' && e && amt > e.balance) return setErr(`Debit cannot exceed the available balance (${rs(e.balance)}).`);
    const ref = `ADJ-${String(13 + history.length).padStart(4, '0')}`;
    d.postLedger({ electricianId: f.electricianId, type: f.kind, amount: f.kind === 'Manual debit' ? -amt : amt, reference: ref, note: f.reason.trim() });
    d.notify(f.electricianId, 'Payment', f.kind === 'Manual credit' ? 'Wallet credited' : 'Wallet adjusted', `${rs(amt)} ${f.kind === 'Manual credit' ? 'added to' : 'deducted from'} your wallet. ${f.reason.trim()}`);
    d.log(`${f.kind} of ${rs(amt)} for ${e?.name}`, 'wallet');
    toast(`${f.kind} of ${rs(amt)} posted`);
    setF({ electricianId: '', kind: 'Manual credit', amount: '', reason: '' }); setErr('');
  };
  return (
    <div className="split">
      <Card title="New adjustment">
        <div className="form-grid single">
          <Field label="Electrician"><select className="input" value={f.electricianId} onChange={x => setF({ ...f, electricianId: x.target.value })}><option value="">Select electrician</option>{d.electricians.map(x => <option key={x.id} value={x.id}>{x.name} — {x.id}</option>)}</select></Field>
          {e && <p className="card-note">Available balance: <b>{rs(e.balance)}</b>{e.pending ? ` · pending ${rs(e.pending)}` : ''}</p>}
          <Field label="Type"><select className="input" value={f.kind} onChange={x => setF({ ...f, kind: x.target.value })}><option>Manual credit</option><option>Manual debit</option></select></Field>
          <Field label="Amount (PKR)"><input className="input" type="number" min={1} value={f.amount} onChange={x => setF({ ...f, amount: x.target.value })} /></Field>
          <Field label="Reason" hint="Recorded permanently in the wallet ledger and sent to the electrician."><textarea className="input" rows={3} value={f.reason} onChange={x => setF({ ...f, reason: x.target.value })} /></Field>
        </div>
        {err && <p className="error-msg">{err}</p>}
        <div className="form-actions"><Btn onClick={submit}>Post adjustment</Btn></div>
        <p className="card-note top-gap">The app’s ledger needs a “manual adjustment” transaction type to show these entries with their own label.</p>
      </Card>
      <Card title="Adjustment history">
        <Table headers={['Reference', 'Date', 'Electrician', 'Reason', 'By', 'Amount']} empty="No manual adjustments yet.">
          {history.map(t => (
            <tr key={t.id}>
              <td className="mono">{t.reference}</td><td>{t.date}</td><td>{d.person(t.electricianId)?.name}</td><td className="wrap">{t.note}</td><td>{t.by}</td><td>{amountCell(t.amount)}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
}

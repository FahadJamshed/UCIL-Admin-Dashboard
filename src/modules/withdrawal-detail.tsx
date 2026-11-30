'use client';
import { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Banknote, Check, Info, Loader, Pause, Play, X } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { ActionMenu, Btn, Card, ConfirmDialog, DetailGrid, DetailHeader, Facts, PersonLink, RecordNotFound, Status, Table, Timeline, useToast } from '@/components/ui';
import { nowStamp, rs } from '@/lib/format';
import { amountCell } from './wallet';

type Action = 'Approve' | 'Reject' | 'Hold' | 'Release' | 'Processing' | 'Paid';
const BACK = '/wallet';

export function WithdrawalDetail({ id }: { id: string }) {
  const d = usePortal(), toast = useToast();
  const [action, setAction] = useState<Action | null>(null);
  const w = d.withdrawals.find(x => x.id === id);
  if (!w) return <RecordNotFound what="withdrawal request" back={BACK} backLabel="Back to Wallet & Withdrawals" />;

  const e = d.person(w.electricianId);
  const tx = d.ledger.find(t => t.id === w.txId) || d.ledger.find(t => t.reference === w.id && t.type === 'Withdrawal');
  const blocked = e?.status === 'Blocked';

  // The app reserved the amount as a pending debit when the request was submitted.
  // Paid completes that debit; Rejected marks it failed, which returns the money to the wallet.
  const run = (a: Action, note: string, ref: string) => {
    const next: Record<Action, string> = { Approve: 'Approved', Reject: 'Rejected', Hold: 'On Hold', Release: 'Pending review', Processing: 'Processing', Paid: 'Paid' };
    const status = next[a];
    if (a === 'Paid' && tx) d.setLedgerStatus(tx.id, 'Completed', `${w.bankName}, paid · Ref ${ref}`);
    if (a === 'Reject' && tx) d.setLedgerStatus(tx.id, 'Failed', `Rejected, amount returned to wallet. ${note}`);
    d.update('withdrawals', w.id, { status, reference: ref || w.reference, history: [...w.history, { status, date: nowStamp(), by: d.adminName(), note: ref ? `Ref ${ref}${note ? ' · ' + note : ''}` : note }] });
    const alerts: Partial<Record<Action, [string, string]>> = {
      Approve: ['Withdrawal approved', `Your withdrawal of ${rs(w.amount)} to ${w.bankName} has been approved and will be paid within 1–2 business days.`],
      Processing: ['Withdrawal processing', `Your payout of ${rs(w.amount)} to ${w.bankName} is being processed.`],
      Paid: ['Withdrawal paid', `${rs(w.amount)} has been sent to your ${w.bankName} account. Ref ${ref}.`],
      Reject: ['Withdrawal rejected', `Your withdrawal of ${rs(w.amount)} was rejected and the amount is back in your wallet. ${note}`],
    };
    const alert = alerts[a];
    if (alert) d.notify(w.electricianId, 'Payment', alert[0], alert[1]);
    d.log(`Withdrawal ${w.id} → ${status}`, 'wallet');
    toast(`${w.id} marked ${status.toLowerCase()}`);
  };

  const can = {
    Approve: ['Pending review', 'On Hold'].includes(w.status), Hold: w.status === 'Pending review', Release: w.status === 'On Hold',
    Reject: ['Pending review', 'On Hold', 'Approved', 'Processing'].includes(w.status), Processing: w.status === 'Approved', Paid: ['Approved', 'Processing'].includes(w.status),
  };
  const dialog: Record<Action, { title: string; msg: string; label: string; note?: string; req?: boolean; danger?: boolean; ref?: boolean }> = {
    Approve: { title: 'Approve withdrawal?', msg: `${rs(w.amount)} was already reserved from ${e?.name}'s wallet when they requested it. Approving queues it for manual payout and notifies them.`, label: 'Approve' },
    Reject: { title: 'Reject withdrawal?', msg: `The reserved ${rs(w.amount)} goes back to ${e?.name}'s available balance and they are notified with your reason.`, label: 'Reject', note: 'Reason', req: true, danger: true },
    Hold: { title: 'Put on hold?', msg: 'Admin-only status while you verify account details. The app keeps showing “Pending Review”.', label: 'Hold', note: 'Reason', req: true },
    Release: { title: 'Release hold?', msg: 'The request returns to the pending review queue.', label: 'Release', note: 'Note' },
    Processing: { title: 'Mark as processing?', msg: 'Indicates the bank / IBFT / mobile-account transfer has been initiated.', label: 'Mark processing', note: 'Note' },
    Paid: { title: 'Mark as paid?', msg: `Confirm ${rs(w.amount)} was sent to ${w.accountTitle} (${w.bankName}).`, label: 'Mark paid', ref: true, note: 'Note' },
  };
  const cfg = action ? dialog[action] : null;
  const recent = d.ledger.filter(t => t.electricianId === w.electricianId).slice(0, 6);

  return (
    <>
      <DetailHeader back={BACK} backLabel="Back to Wallet & Withdrawals" title={`Withdrawal ${w.id}`}
        badges={<><Status>{w.status}</Status><span className="muted">Requested {w.date}</span></>}
        actions={<>
          {can.Approve && <Btn icon={Check} disabled={blocked} onClick={() => setAction('Approve')}>Approve</Btn>}
          {can.Processing && <Btn variant="secondary" icon={Loader} onClick={() => setAction('Processing')}>Mark processing</Btn>}
          {can.Paid && <Btn icon={Banknote} onClick={() => setAction('Paid')}>Mark as paid</Btn>}
          <ActionMenu items={[
            { label: 'Put on hold', icon: Pause, onClick: () => setAction('Hold'), hidden: !can.Hold },
            { label: 'Release hold', icon: Play, onClick: () => setAction('Release'), hidden: !can.Release },
            { label: 'Reject request', icon: X, onClick: () => setAction('Reject'), danger: true, hidden: !can.Reject },
          ]} />
        </>} />

      {blocked && can.Approve && <div className="callout warning"><AlertTriangle size={16} /><span>This electrician is blocked. Approval is disabled. Reject the request to return the reserved amount.</span></div>}
      {w.status === 'On Hold' && <div className="callout info"><Info size={16} /><span>On Hold is visible only to admins. The electrician still sees “Pending Review” in the app.</span></div>}

      <Facts items={[['Amount', <b key="a" className="fact-big">{rs(w.amount)}</b>], ['Fee', rs(w.fee || 0)], ['Net payout', rs(w.amount - (w.fee || 0))], ['Bank', w.bankName], ['Ledger entry', tx ? <Status key="t">{tx.status}</Status> : '—'], ['Payout reference', w.reference || '—']]} />

      <div className="two-col">
        <div>
          <Card title="Bank account (Bank Account payout)">
            <DetailGrid items={[['Bank / wallet', w.bankName], ['Account holder', w.accountTitle], ['IBAN / account number', <span key="a" className="mono">{w.accountNumber}</span>], ['Requested', w.date], ['Payout reference', w.reference || '—']]} />
          </Card>
          <Card title="Audit trail">
            <Timeline items={w.history.map((h: Row) => ({ title: h.status, date: `${h.date} · ${h.by}`, note: h.note }))} />
          </Card>
        </div>
        <div>
          <Card title="Electrician" action={e && <Link className="text-link" href={`/electricians/${e.id}`}>View profile</Link>}>
            {e && <div className="card-person"><PersonLink id={e.id} name={e.name} sub={`${e.id} · ${e.phone}`} /></div>}
            <DetailGrid items={[['Available balance', rs(e?.balance || 0)], ['Pending rewards', rs(e?.pending || 0)], ['City', e?.city], ['Rank', e?.rank], ['Account status', <Status key="s">{e?.status || '—'}</Status>]]} />
          </Card>
          <Card title="Recent wallet activity">
            <Table headers={['Date', 'Type', 'Status', 'Amount']} empty="No wallet transactions.">
              {recent.map(t => <tr key={t.id}><td>{t.date}</td><td>{t.type}<small className="subcell mono">{t.reference}</small></td><td><Status>{t.status || 'Completed'}</Status></td><td>{amountCell(t.amount)}</td></tr>)}
            </Table>
          </Card>
        </div>
      </div>

      {action && cfg && <ConfirmDialog title={cfg.title} message={cfg.msg} confirmLabel={cfg.label} danger={cfg.danger} noteLabel={cfg.note} noteRequired={cfg.req}
        extraField={cfg.ref ? { label: 'Payout transaction reference', placeholder: 'e.g. JC-77120934 or IBFT ref', required: true } : undefined}
        onConfirm={(note, ref) => run(action, note, ref)} onClose={() => setAction(null)} />}
    </>
  );
}

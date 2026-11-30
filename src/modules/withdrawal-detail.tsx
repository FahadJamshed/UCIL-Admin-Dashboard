'use client';
import { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Banknote, Check, Loader, Pause, Play, X } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { ActionMenu, Btn, Card, ConfirmDialog, DetailGrid, DetailHeader, Facts, PersonLink, RecordNotFound, Status, Table, Timeline, useToast } from '@/components/ui';
import { nowStamp, rs } from '@/lib/format';

type Action = 'Approve' | 'Reject' | 'Hold' | 'Release' | 'Processing' | 'Paid';
const BACK = '/wallet';

export function WithdrawalDetail({ id }: { id: string }) {
  const d = usePortal(), toast = useToast();
  const [action, setAction] = useState<Action | null>(null);
  const w = d.withdrawals.find(x => x.id === id);
  if (!w) return <RecordNotFound what="withdrawal request" back={BACK} backLabel="Back to Wallet & Withdrawals" />;

  const e = d.person(w.electricianId);
  const debited = d.ledger.some(t => t.reference === w.id && t.type === 'Withdrawal');
  const insufficient = !debited && (e?.balance ?? 0) < w.amount;
  const blocked = e?.status === 'Blocked';

  const run = (a: Action, note: string, ref: string) => {
    const next: Record<Action, string> = { Approve: 'Approved', Reject: 'Rejected', Hold: 'On Hold', Release: 'Pending', Processing: 'Processing', Paid: 'Paid' };
    const status = next[a];
    if (a === 'Approve' && !debited) d.postLedger({ electricianId: w.electricianId, type: 'Withdrawal', amount: -w.amount, reference: w.id, note: `${w.method} payout` });
    if (a === 'Reject' && debited) d.postLedger({ electricianId: w.electricianId, type: 'Withdrawal reversal', amount: w.amount, reference: w.id, note });
    d.update('withdrawals', w.id, { status, reference: ref || w.reference, history: [...w.history, { status, date: nowStamp(), by: 'Sarah Ahmed', note: ref ? `Ref ${ref}${note ? ' · ' + note : ''}` : note }] });
    if (a === 'Paid' || a === 'Reject') {
      d.add('notifications', {
        id: d.nextId('N'), category: 'Payment', audience: 'Specific electrician', target: w.electricianId, language: e?.language || 'Urdu', date: nowStamp(), status: 'Sent', recipients: 1,
        title: a === 'Paid' ? 'Withdrawal paid' : 'Withdrawal rejected',
        message: a === 'Paid' ? `${rs(w.amount)} has been sent to your ${w.method} account.` : `Your withdrawal of ${rs(w.amount)} was rejected. ${note}`,
      });
    }
    d.log(`Withdrawal ${w.id} → ${status}`, 'wallet');
    toast(`${w.id} marked ${status.toLowerCase()}`);
  };

  const can = {
    Approve: ['Pending', 'On Hold'].includes(w.status), Hold: w.status === 'Pending', Release: w.status === 'On Hold',
    Reject: ['Pending', 'On Hold', 'Approved', 'Processing'].includes(w.status), Processing: w.status === 'Approved', Paid: ['Approved', 'Processing'].includes(w.status),
  };
  const dialog: Record<Action, { title: string; msg: string; label: string; note?: string; req?: boolean; danger?: boolean; ref?: boolean }> = {
    Approve: { title: 'Approve withdrawal?', msg: `${rs(w.amount)} will be deducted from ${e?.name}'s wallet and queued for manual payout.`, label: 'Approve' },
    Reject: { title: 'Reject withdrawal?', msg: debited ? `The ${rs(w.amount)} already deducted will be returned to the wallet.` : 'No money moves. The electrician is notified with your reason.', label: 'Reject', note: 'Reason', req: true, danger: true },
    Hold: { title: 'Put on hold?', msg: 'Use this while you verify account details or investigate activity.', label: 'Hold', note: 'Reason', req: true },
    Release: { title: 'Release hold?', msg: 'The request returns to the pending queue.', label: 'Release', note: 'Note' },
    Processing: { title: 'Mark as processing?', msg: 'Indicates the payout has been initiated in JazzCash / EasyPaisa / bank.', label: 'Mark processing', note: 'Note' },
    Paid: { title: 'Mark as paid?', msg: `Confirm ${rs(w.amount)} was sent to ${w.accountTitle}. The electrician gets a payment notification.`, label: 'Mark paid', ref: true, note: 'Note' },
  };
  const cfg = action ? dialog[action] : null;
  const recent = d.ledger.filter(t => t.electricianId === w.electricianId).slice(0, 6);

  return (
    <>
      <DetailHeader back={BACK} backLabel="Back to Wallet & Withdrawals" title={`Withdrawal ${w.id}`}
        badges={<><Status>{w.status}</Status><span className="muted">Requested {w.date}</span></>}
        actions={<>
          {can.Approve && <Btn icon={Check} disabled={insufficient || blocked} onClick={() => setAction('Approve')}>Approve</Btn>}
          {can.Processing && <Btn variant="secondary" icon={Loader} onClick={() => setAction('Processing')}>Mark processing</Btn>}
          {can.Paid && <Btn icon={Banknote} onClick={() => setAction('Paid')}>Mark as paid</Btn>}
          <ActionMenu items={[
            { label: 'Put on hold', icon: Pause, onClick: () => setAction('Hold'), hidden: !can.Hold },
            { label: 'Release hold', icon: Play, onClick: () => setAction('Release'), hidden: !can.Release },
            { label: 'Reject request', icon: X, onClick: () => setAction('Reject'), danger: true, hidden: !can.Reject },
          ]} />
        </>} />

      {(insufficient || blocked) && can.Approve && (
        <div className="callout warning"><AlertTriangle size={16} /><span>{blocked ? 'This electrician is blocked. Approval is disabled.' : `Wallet balance (${rs(e?.balance || 0)}) is lower than the requested amount. Approval is disabled.`}</span></div>
      )}

      <Facts items={[['Amount', <b key="a" className="fact-big">{rs(w.amount)}</b>], ['Method', w.method], ['Electrician', e?.name || w.electricianId], ['Wallet balance', rs(e?.balance || 0)], ['Payout reference', w.reference || '—']]} />

      <div className="two-col">
        <div>
          <Card title="Payout details">
            <DetailGrid items={[['Method', w.method], ['Account title', w.accountTitle], [w.method === 'Bank transfer' ? 'IBAN' : 'Mobile account', <span key="a" className="mono">{w.account}</span>], ['Bank', w.bank || '—'], ['Requested', w.date], ['Payout reference', w.reference || '—']]} />
          </Card>
          <Card title="Audit trail">
            <Timeline items={w.history.map((h: Row) => ({ title: h.status, date: `${h.date} · ${h.by}`, note: h.note }))} />
          </Card>
        </div>
        <div>
          <Card title="Electrician" action={e && <Link className="text-link" href={`/electricians/${e.id}`}>View profile</Link>}>
            {e && <div className="card-person"><PersonLink id={e.id} name={e.name} sub={`${e.id} · ${e.phone}`} /></div>}
            <DetailGrid items={[['City', e?.city], ['Rank', e?.rank], ['Account status', <Status key="s">{e?.status || '—'}</Status>], ['Verification', <Status key="v">{e?.verification || '—'}</Status>]]} />
          </Card>
          <Card title="Recent wallet activity">
            <Table headers={['Date', 'Type', 'Amount']} empty="No wallet transactions.">
              {recent.map(t => <tr key={t.id}><td>{t.date}</td><td>{t.type}<small className="subcell mono">{t.reference}</small></td><td className={t.amount < 0 ? 'negative' : 'positive-amount'}>{t.amount < 0 ? '−' : '+'}{rs(Math.abs(t.amount))}</td></tr>)}
            </Table>
          </Card>
        </div>
      </div>

      {action && cfg && <ConfirmDialog title={cfg.title} message={cfg.msg} confirmLabel={cfg.label} danger={cfg.danger} noteLabel={cfg.note} noteRequired={cfg.req}
        extraField={cfg.ref ? { label: 'Payout transaction reference', placeholder: 'e.g. JC-77120934', required: true } : undefined}
        onConfirm={(note, ref) => run(action, note, ref)} onClose={() => setAction(null)} />}
    </>
  );
}

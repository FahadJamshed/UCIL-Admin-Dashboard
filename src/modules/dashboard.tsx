'use client';
import Link from 'next/link';
import { AlertTriangle, ArrowRight, Banknote, Gift, Megaphone, QrCode, Target, Users } from 'lucide-react';
import { usePortal } from '@/components/portal-provider';
import { Card, Empty, Metric, PageHead, PersonLink, Status, Table } from '@/components/ui';
import { num, rs } from '@/lib/format';

const REWARD_TYPES = ['QR reward', 'Scratch reward', 'Mission bonus', 'Referral bonus', 'Campaign bonus', 'Manual credit'];

export default function Dashboard() {
  const d = usePortal();
  const name = (id: string) => d.person(id)?.name || id;
  const pending = d.withdrawals.filter(w => ['Pending review', 'On Hold'].includes(w.status));
  const flagged = d.rewardScans.filter(s => s.review === 'Pending review');
  const fakeReports = d.coilChecks.filter(c => c.reported && c.reportStatus !== 'Resolved');
  const distributed = d.ledger.filter(t => REWARD_TYPES.includes(t.type) && (t.status || 'Completed') === 'Completed').reduce((n, t) => n + t.amount, 0);
  const activeCampaigns = d.campaigns.filter(c => c.status === 'Active');

  return (
    <>
      <PageHead title="Dashboard" sub="Today’s operations at a glance — items that need action are linked directly." />

      <div className="metric-grid six">
        <Metric label="Total electricians" value={num(d.electricians.length)} icon={Users} hint={`${d.electricians.filter(e => e.status === 'Active').length} active`} href="/electricians" />
        <Metric label="QR / reward scans" value={num(d.rewardScans.length)} icon={QrCode} hint={`${d.rewardScans.filter(s => s.status === 'Credited').length} credited`} href="/coil-verification?tab=reward-scans" />
        <Metric label="Pending withdrawals" value={num(pending.length)} icon={Banknote} tone={pending.length ? 'red' : 'gold'} hint={rs(pending.reduce((n, w) => n + w.amount, 0))} href="/wallet" />
        <Metric label="Rewards distributed" value={rs(distributed)} icon={Gift} tone="green" hint="Wallet credits to date" href="/wallet?tab=wallet-ledger" />
        <Metric label="Active missions" value={num(d.missions.filter(m => m.status === 'Active').length)} icon={Target} href="/missions" />
        <Metric label="Active campaigns" value={num(activeCampaigns.length)} icon={Megaphone} href="/campaigns" />
      </div>

      <div className="dash-grid">
        <div>
          <Card title="Pending withdrawal requests" action={<Link className="text-link" href="/wallet">Open queue <ArrowRight size={13} /></Link>}>
            <Table headers={['Request', 'Electrician', 'Amount', 'Bank', 'Requested', 'Status']} empty="No withdrawals are waiting for action.">
              {pending.slice(0, 5).map(w => (
                <tr key={w.id}>
                  <td><Link className="row-link" href={`/wallet/withdrawals/${w.id}`}>{w.id}</Link></td>
                  <td><PersonLink id={w.electricianId} name={name(w.electricianId)} sub={w.electricianId} /></td>
                  <td><b>{rs(w.amount)}</b></td><td>{w.bankName}</td><td>{w.date}</td><td><Status>{w.status}</Status></td>
                </tr>
              ))}
            </Table>
          </Card>

          <Card title="Recent QR scans" action={<Link className="text-link" href="/coil-verification?tab=reward-scans">All scans <ArrowRight size={13} /></Link>}>
            <Table headers={['Code', 'Electrician', 'Product', 'Reward', 'Status']}>
              {d.rewardScans.slice(0, 6).map(s => (
                <tr key={s.id}>
                  <td><span className="mono">{s.code}</span><small className="subcell">{s.method} · {s.date}</small></td>
                  <td>{name(s.electricianId)}</td>
                  <td>{d.product(s.productId)?.name || '—'}</td>
                  <td>{s.cash && s.status === 'Credited' ? rs(s.cash) : '—'}</td><td><Status>{s.status}</Status></td>
                </tr>
              ))}
            </Table>
          </Card>
        </div>

        <div>
          <Card title="Needs review" action={<Link className="text-link" href="/coil-verification?tab=flagged-review">Review <ArrowRight size={13} /></Link>}>
            {flagged.length || fakeReports.length ? (
              <div className="list">
                {flagged.slice(0, 4).map(s => (
                  <Link key={s.id} href={`/coil-verification?tab=flagged-review&open=${s.id}`} className="list-row">
                    <span className="list-ico bad"><AlertTriangle size={14} /></span>
                    <span><b>{s.code}</b><small>{name(s.electricianId)} · {s.reason || s.status}</small></span>
                    <Status>{s.status}</Status>
                  </Link>
                ))}
                {fakeReports.slice(0, 2).map(c => (
                  <Link key={c.id} href={`/coil-verification?open=${c.id}`} className="list-row">
                    <span className="list-ico bad"><AlertTriangle size={14} /></span>
                    <span><b>Suspected fake coil · {c.serial}</b><small>{c.city} · {c.note}</small></span>
                    <Status>{c.reportStatus}</Status>
                  </Link>
                ))}
              </div>
            ) : <Empty text="Nothing waiting for review." />}
          </Card>

          <Card title="Active campaigns" action={<Link className="text-link" href="/campaigns">Manage <ArrowRight size={13} /></Link>}>
            {activeCampaigns.length ? activeCampaigns.map(c => (
              <Link key={c.id} href={`/campaigns/${c.id}`} className="list-row">
                <span className="list-ico"><Megaphone size={14} /></span>
                <span><b>{c.titleEn}</b><small>{num(c.participants)} participants · ends {c.end}</small></span>
                <span className="tag">{c.type}</span>
              </Link>
            )) : <Empty text="No campaigns are running." />}
          </Card>

          <Card title="Recent activity">
            <div className="list">
              {d.activity.slice(0, 6).map(a => (
                <div key={a.id} className="list-row static">
                  <span className={`list-dot ${a.kind}`} />
                  <span><b>{a.text}</b><small>{a.date}</small></span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

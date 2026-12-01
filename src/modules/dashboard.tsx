'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle, ArrowRight, Banknote, Calendar, CheckCircle2, Clock, Download,
  Gift, Megaphone, QrCode, RotateCcw, ShieldAlert, ShieldCheck, Target, Users, X,
} from 'lucide-react';
import { Thumb } from '@/components/image-field';
import { Row, usePortal } from '@/components/portal-provider';
import {
  Btn, Card, Empty, FilterSelect, Metric, PageHead, PersonLink, SearchBox, Status, Table, useToast,
} from '@/components/ui';
import { downloadCsv, formatDayKey, num, rs, shiftDayKey, toDayKey, today } from '@/lib/format';
import { SCAN_STATUSES } from '@/modules/coil-verification';
import { WITHDRAWAL_STATUSES } from '@/modules/wallet';

const REWARD_TYPES = ['QR reward', 'Scratch reward', 'Mission bonus', 'Referral bonus', 'Campaign bonus', 'Manual credit'];
const NEEDS_ACTION = ['Pending review', 'On Hold'];

type DatePreset = 'all' | 'today' | '7d' | '30d' | 'month' | 'custom';

const DATE_PRESETS: { id: DatePreset; label: string }[] = [
  { id: 'all', label: 'All time' },
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: 'month', label: 'This Month' },
  { id: 'custom', label: 'Custom' },
];

const WITHDRAWAL_FILTER_OPTIONS = ['Needs action', 'All statuses', ...WITHDRAWAL_STATUSES];

type DateRange = { from: string; to: string; invalid: boolean; label: string };

function isDayInRange(rawDate: string | undefined, preset: DatePreset, range: DateRange): boolean {
  if (preset === 'all') return true;
  if (range.invalid) return false;
  const key = toDayKey(rawDate);
  if (!key) return false;
  if (range.from && key < range.from) return false;
  if (range.to && key > range.to) return false;
  return true;
}

function doesIntervalOverlap(startRaw: string | undefined, endRaw: string | undefined, preset: DatePreset, range: DateRange): boolean {
  if (preset === 'all') return true;
  if (range.invalid) return false;
  if (!range.from && !range.to) return true;
  const s = toDayKey(startRaw);
  const e = toDayKey(endRaw);
  if (range.to && s && s > range.to) return false;
  if (range.from && e && e < range.from) return false;
  return true;
}

function searchMatches(query: string, ...values: unknown[]): boolean {
  const term = query.trim().toLowerCase();
  if (!term) return true;
  return values.some(v => String(v ?? '').toLowerCase().includes(term));
}

export default function Dashboard() {
  const d = usePortal();
  const router = useRouter();
  const toast = useToast();

  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [withdrawalStatus, setWithdrawalStatus] = useState('Needs action');
  const [scanStatus, setScanStatus] = useState('');
  const [q, setQ] = useState('');

  const { person, product } = d;
  const name = (id: string) => person(id)?.name || id;

  // Anchor relative presets to the latest operational timestamp present in the portal data
  // (falls back to today's calendar date) so presets work reliably with both demo seed data and new actions.
  const anchorDay = useMemo(() => {
    const keys = [
      ...d.rewardScans.map(x => toDayKey(x.date)),
      ...d.withdrawals.map(x => toDayKey(x.date)),
      ...d.coilChecks.map(x => toDayKey(x.date)),
      ...d.ledger.map(x => toDayKey(x.date)),
      ...d.activity.map(x => toDayKey(x.date)),
    ].filter((k): k is string => Boolean(k));
    if (!keys.length) return toDayKey(today()) || '2026-11-30';
    return keys.sort().at(-1)!;
  }, [d.rewardScans, d.withdrawals, d.coilChecks, d.ledger, d.activity]);

  const resolvedRange = useMemo<DateRange>(() => {
    if (datePreset === 'all') return { from: '', to: '', invalid: false, label: 'All dates' };
    if (datePreset === 'today') return { from: anchorDay, to: anchorDay, invalid: false, label: `Today · ${formatDayKey(anchorDay)}` };
    if (datePreset === '7d') {
      const from = shiftDayKey(anchorDay, -6);
      return { from, to: anchorDay, invalid: false, label: `${formatDayKey(from)} – ${formatDayKey(anchorDay)}` };
    }
    if (datePreset === '30d') {
      const from = shiftDayKey(anchorDay, -29);
      return { from, to: anchorDay, invalid: false, label: `${formatDayKey(from)} – ${formatDayKey(anchorDay)}` };
    }
    if (datePreset === 'month') {
      const from = `${anchorDay.slice(0, 7)}-01`;
      return { from, to: anchorDay, invalid: false, label: `${formatDayKey(from)} – ${formatDayKey(anchorDay)}` };
    }
    const invalid = Boolean(customFrom && customTo && customFrom > customTo);
    const label = invalid
      ? 'Invalid date range'
      : customFrom && customTo
        ? `${formatDayKey(customFrom)} – ${formatDayKey(customTo)}`
        : customFrom
          ? `From ${formatDayKey(customFrom)}`
          : customTo
            ? `Up to ${formatDayKey(customTo)}`
            : 'Select custom date range';
    return { from: customFrom, to: customTo, invalid, label };
  }, [datePreset, anchorDay, customFrom, customTo]);

  const filteredElectricians = useMemo(() => d.electricians.filter(e =>
    isDayInRange(e.joined, datePreset, resolvedRange) &&
    searchMatches(q, e.id, e.name, e.phone, e.city, e.area, e.rank, e.specialization, e.referralCode, e.status, e.joined),
  ), [d.electricians, datePreset, resolvedRange, q]);

  const filteredScans = useMemo(() => d.rewardScans.filter(s =>
    isDayInRange(s.date, datePreset, resolvedRange) &&
    (!scanStatus || s.status === scanStatus) &&
    searchMatches(
      q, s.id, s.code, s.method, s.electricianId, person(s.electricianId)?.name,
      s.productId, product(s.productId)?.name, product(s.productId)?.sku, s.city, s.status, s.reason, s.date,
    ),
  ), [d.rewardScans, person, product, datePreset, resolvedRange, scanStatus, q]);

  const filteredWithdrawals = useMemo(() => d.withdrawals.filter(w => {
    const statusOk = withdrawalStatus === 'All statuses'
      ? true
      : withdrawalStatus === 'Needs action'
        ? NEEDS_ACTION.includes(w.status)
        : w.status === withdrawalStatus;
    return statusOk &&
      isDayInRange(w.date, datePreset, resolvedRange) &&
      searchMatches(q, w.id, w.electricianId, person(w.electricianId)?.name, w.bankName, w.accountTitle, w.accountNumber, w.reference, w.txId, w.status, w.date, w.amount);
  }), [d.withdrawals, person, withdrawalStatus, datePreset, resolvedRange, q]);

  const filteredCoilChecks = useMemo(() => d.coilChecks.filter(c =>
    isDayInRange(c.date, datePreset, resolvedRange) &&
    searchMatches(q, c.id, c.serial, c.electricianId, person(c.electricianId)?.name, product(c.productId)?.name, c.city, c.note, c.reportStatus, c.result, c.date),
  ), [d.coilChecks, person, product, datePreset, resolvedRange, q]);

  const filteredFakeReports = useMemo(() => filteredCoilChecks.filter(c =>
    c.reported && c.reportStatus !== 'Resolved',
  ), [filteredCoilChecks]);

  const filteredDistributed = useMemo(() => d.ledger
    .filter(t =>
      REWARD_TYPES.includes(t.type) &&
      (t.status || 'Completed') === 'Completed' &&
      isDayInRange(t.date, datePreset, resolvedRange) &&
      searchMatches(q, t.id, t.electricianId, person(t.electricianId)?.name, t.type, t.reference, t.note, t.by, t.date),
    )
    .reduce((n, t) => n + t.amount, 0),
  [d.ledger, person, datePreset, resolvedRange, q]);

  const filteredMissions = useMemo(() => d.missions.filter(m =>
    m.status === 'Active' &&
    doesIntervalOverlap(m.start, m.end, datePreset, resolvedRange) &&
    searchMatches(q, m.id, m.title, m.urduTitle, m.category, m.tracks, m.status),
  ), [d.missions, datePreset, resolvedRange, q]);

  const filteredCampaigns = useMemo(() => d.campaigns.filter(c =>
    c.status === 'Active' &&
    doesIntervalOverlap(c.start, c.end, datePreset, resolvedRange) &&
    searchMatches(q, c.id, c.titleEn, c.titleUr, c.type, c.periodEn, c.status),
  ), [d.campaigns, datePreset, resolvedRange, q]);

  const filteredActivity = useMemo(() => d.activity.filter(a =>
    isDayInRange(a.date, datePreset, resolvedRange) &&
    searchMatches(q, a.id, a.text, a.kind, a.date),
  ), [d.activity, datePreset, resolvedRange, q]);

  const isFiltered = datePreset !== 'all' || withdrawalStatus !== 'Needs action' || scanStatus !== '' || q.trim() !== '';

  const resetFilters = () => {
    setDatePreset('all');
    setCustomFrom('');
    setCustomTo('');
    setWithdrawalStatus('Needs action');
    setScanStatus('');
    setQ('');
    toast('Dashboard filters reset to default');
  };

  const scanAnalytics = useMemo(() => ({
    total: filteredScans.length,
    valid: filteredScans.filter(s => s.status === 'Valid').length,
    invalid: filteredScans.filter(s => s.status === 'Invalid').length,
  }), [filteredScans]);

  const withdrawalsTotal = useMemo(
    () => filteredWithdrawals.reduce((n, w) => n + Number(w.amount || 0), 0),
    [filteredWithdrawals],
  );

  const reviewCount = filteredFakeReports.length;
  const totalDashboardRecords = filteredWithdrawals.length + filteredScans.length + filteredFakeReports.length + filteredCampaigns.length + filteredActivity.length;

  const exportCsv = () => {
    const rows: (string | number)[][] = [
      ...filteredWithdrawals.map((w: Row) => [
        'Withdrawal Request',
        w.id,
        w.date,
        w.electricianId,
        name(w.electricianId),
        w.reference || w.txId || '',
        `${w.bankName} (${w.accountNumber})`,
        w.amount,
        '',
        w.status,
        w.accountTitle ? `Account: ${w.accountTitle}` : '',
      ]),
      ...filteredScans.map((s: Row) => [
        'Reward Scan',
        s.id,
        s.date,
        s.electricianId,
        name(s.electricianId),
        s.code,
        `${s.method} · ${d.product(s.productId)?.name || 'Unlinked product'}${s.city ? ` · ${s.city}` : ''}`,
        s.status === 'Valid' ? s.cash : 0,
        s.status === 'Valid' ? s.xp : 0,
        s.status,
        s.reason || '',
      ]),
      ...filteredFakeReports.map((c: Row) => [
        'Coil Review',
        c.id,
        c.date,
        c.electricianId,
        name(c.electricianId),
        c.serial,
        `${c.city} · ${c.result}`,
        '',
        '',
        c.reportStatus || 'Open',
        c.note || '',
      ]),
      ...filteredCampaigns.map((c: Row) => [
        'Active Campaign',
        c.id,
        `${c.start} – ${c.end}`,
        '',
        '',
        c.type,
        c.titleEn,
        '',
        '',
        c.status,
        `${c.participants} participants`,
      ]),
      ...filteredActivity.map((a: Row) => [
        'Recent Activity',
        a.id,
        a.date,
        '',
        '',
        a.kind,
        a.text,
        '',
        '',
        'Logged',
        '',
      ]),
    ];

    if (!rows.length) {
      toast('No dashboard records match the current filters to export');
      return;
    }

    const stamp = toDayKey(today()) || anchorDay;
    const tag = datePreset === 'custom'
      ? `custom-${customFrom || 'start'}-to-${customTo || 'end'}`
      : datePreset;
    const filename = `ucil-dashboard-${tag}-${stamp}.csv`;

    downloadCsv(
      filename,
      ['Section', 'Record ID', 'Date', 'Electrician ID', 'Electrician Name', 'Code / Reference', 'Details', 'Amount (PKR)', 'XP', 'Status', 'Notes'],
      rows,
    );
    toast(`Exported ${rows.length} dashboard record${rows.length === 1 ? '' : 's'} to CSV`);
  };

  const withdrawalLabel = withdrawalStatus === 'Needs action'
    ? 'Pending withdrawals'
    : withdrawalStatus === 'All statuses'
      ? 'All withdrawals'
      : `Withdrawals · ${withdrawalStatus}`;

  const withdrawalCardTitle = withdrawalStatus === 'Needs action'
    ? 'Pending withdrawal requests'
    : withdrawalStatus === 'All statuses'
      ? 'Withdrawal requests'
      : `Withdrawal requests · ${withdrawalStatus}`;

  const withdrawalTone = withdrawalStatus === 'Paid'
    ? 'green'
    : withdrawalStatus === 'Needs action'
      ? (filteredWithdrawals.length ? 'red' : 'gold')
      : 'gold';

  const shownWithdrawals = filteredWithdrawals.slice(0, 6);
  const shownScans = filteredScans.slice(0, 6);

  return (
    <>
      <PageHead
        title="Dashboard"
        sub="Operations at a glance — filter activity across dates, statuses, and records or export the filtered view."
        actions={
          <>
            {isFiltered && (
              <Btn variant="secondary" icon={RotateCcw} onClick={resetFilters}>Reset filters</Btn>
            )}
            <Btn variant="primary" icon={Download} onClick={exportCsv}>Export CSV</Btn>
          </>
        }
      />

      {/* Filter Control Bar */}
      <section className="card dash-filter-card" aria-label="Dashboard filters">
        <div className="dash-filter-top">
          <div className="dash-date-group">
            <span className="dash-filter-label"><Calendar size={13} /> Period</span>
            <div className="seg dash-seg" role="group" aria-label="Date range presets">
              {DATE_PRESETS.map(p => (
                <button
                  key={p.id}
                  type="button"
                  className={datePreset === p.id ? 'active' : ''}
                  aria-pressed={datePreset === p.id}
                  onClick={() => setDatePreset(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="dash-filter-inputs">
            <SearchBox
              value={q}
              onChange={setQ}
              placeholder="Search electrician, code, WDR ID, bank, city…"
            />
            <FilterSelect
              label="Withdrawals: Needs action"
              value={withdrawalStatus === 'Needs action' ? '' : withdrawalStatus}
              onChange={v => setWithdrawalStatus(v || 'Needs action')}
              options={WITHDRAWAL_FILTER_OPTIONS.filter(o => o !== 'Needs action')}
            />
            <FilterSelect
              label="Scans: All statuses"
              value={scanStatus}
              onChange={setScanStatus}
              options={SCAN_STATUSES}
            />
            <Btn
              variant="ghost"
              small
              icon={RotateCcw}
              disabled={!isFiltered}
              onClick={resetFilters}
              title="Restore default dashboard view"
            >
              Reset
            </Btn>
          </div>
        </div>

        {datePreset === 'custom' && (
          <div className="dash-custom-dates">
            <label className="dash-date-field">
              <span>From</span>
              <input
                type="date"
                className="input"
                aria-label="Custom start date"
                value={customFrom}
                onChange={e => setCustomFrom(e.target.value)}
              />
            </label>
            <label className="dash-date-field">
              <span>To</span>
              <input
                type="date"
                className="input"
                aria-label="Custom end date"
                value={customTo}
                onChange={e => setCustomTo(e.target.value)}
              />
            </label>
            {resolvedRange.invalid && (
              <p className="dash-date-error" role="alert">Start date must be on or before end date.</p>
            )}
          </div>
        )}

        <div className="dash-filter-meta">
          <div className="dash-active-chips">
            <span className="dash-meta-pill">
              <Clock size={12} /> {resolvedRange.label}
            </span>
            {withdrawalStatus !== 'Needs action' && (
              <button type="button" className="dash-filter-chip" onClick={() => setWithdrawalStatus('Needs action')}>
                Withdrawals: {withdrawalStatus} <X size={11} />
              </button>
            )}
            {scanStatus && (
              <button type="button" className="dash-filter-chip" onClick={() => setScanStatus('')}>
                Scan: {scanStatus} <X size={11} />
              </button>
            )}
            {q.trim() && (
              <button type="button" className="dash-filter-chip" onClick={() => setQ('')}>
                Search: “{q.trim()}” <X size={11} />
              </button>
            )}
          </div>
          <span className="dash-record-count">
            <b>{num(totalDashboardRecords)}</b> matching record{totalDashboardRecords === 1 ? '' : 's'} in view
          </span>
        </div>
      </section>

      {/* KPI Strip */}
      <div className="metric-grid three dash-metrics">
        <Metric
          label="Total Electricians"
          value={num(filteredElectricians.length)}
          icon={Users}
          tone="blue"
          hint={`${filteredElectricians.filter(e => e.status === 'Active').length} active${datePreset !== 'all' ? ' · joined in period' : ''}`}
          href="/electricians"
        />
        <Metric
          label="Verified Electricians"
          value={num(filteredElectricians.filter(e => e.cnicStatus === 'Verified').length)}
          icon={ShieldCheck}
          tone="green"
          hint={`${filteredElectricians.filter(e => e.cnicStatus === 'Pending').length} CNIC pending verification`}
          href="/electricians?tab=cnic-verification"
        />
        <Metric
          label="Total Coil Authenticity Checks"
          value={num(filteredCoilChecks.length)}
          icon={ShieldAlert}
          tone={filteredFakeReports.length ? 'red' : 'gold'}
          hint={`${filteredCoilChecks.filter(c => c.result === 'Genuine').length} genuine · ${filteredFakeReports.length} open reports`}
          href="/coil-verification"
        />
        <Metric
          label="Valid QR Scans"
          value={num(scanAnalytics.valid)}
          icon={CheckCircle2}
          tone="green"
          hint="Verified via UCIL system"
          href="/coil-verification?tab=reward-scans"
        />
        <Metric
          label="Invalid QR Scans"
          value={num(scanAnalytics.invalid)}
          icon={QrCode}
          tone={scanAnalytics.invalid ? 'red' : 'gold'}
          hint={`${num(scanAnalytics.total)} total scans recorded`}
          href="/coil-verification?tab=reward-scans"
        />
        <Metric
          label={withdrawalStatus === 'Needs action' ? 'Pending Withdrawals' : withdrawalLabel}
          value={num(filteredWithdrawals.length)}
          icon={Banknote}
          tone={withdrawalTone}
          hint={rs(withdrawalsTotal)}
          href="/wallet"
        />
        <Metric
          label="Total Rewards Distributed"
          value={rs(filteredDistributed)}
          icon={Gift}
          tone="green"
          hint={datePreset === 'all' && !q.trim() ? 'Completed wallet credits' : 'Credits in selected view'}
          href="/wallet?tab=wallet-ledger"
        />
        <Metric
          label="Active Missions"
          value={num(filteredMissions.length)}
          icon={Target}
          tone="gold"
          hint={`${d.missionParticipants.filter(p => filteredMissions.some(m => m.id === p.missionId)).length} participants tracked`}
          href="/missions"
        />
        <Metric
          label="Active Campaigns"
          value={num(filteredCampaigns.length)}
          icon={Megaphone}
          tone="blue"
          hint={`${num(filteredCampaigns.reduce((n, c) => n + Number(c.participants || 0), 0))} participants`}
          href="/campaigns"
        />
      </div>

      {/* Main Two-Column Operational Workspace */}
      <div className="dash-grid">
        <div className="dash-main-col">
          <Card
            title={withdrawalCardTitle}
            className="dash-card"
            action={
              <div className="dash-card-actions">
                <span className="dash-count-pill">{num(filteredWithdrawals.length)} · {rs(withdrawalsTotal)}</span>
                <Link className="text-link" href="/wallet">Open queue <ArrowRight size={13} /></Link>
              </div>
            }
          >
            {shownWithdrawals.length ? (
              <>
                <Table headers={['Request', 'Electrician', 'Amount', 'Bank', 'Requested', 'Status']} empty={false}>
                  {shownWithdrawals.map(w => (
                    <tr key={w.id} className="clickable" onClick={() => router.push(`/wallet/withdrawals/${w.id}`)}>
                      <td><Link className="row-link mono" href={`/wallet/withdrawals/${w.id}`} onClick={e => e.stopPropagation()}>{w.id}</Link></td>
                      <td><PersonLink id={w.electricianId} name={name(w.electricianId)} sub={w.electricianId} /></td>
                      <td><b>{rs(w.amount)}</b></td>
                      <td>{w.bankName}<small className="subcell mono">{w.accountNumber}</small></td>
                      <td>{w.date}</td>
                      <td><Status>{w.status}</Status></td>
                    </tr>
                  ))}
                </Table>
                {filteredWithdrawals.length > shownWithdrawals.length && (
                  <div className="dash-card-foot">
                    <span>Showing {shownWithdrawals.length} of {filteredWithdrawals.length} matching requests</span>
                    <Link className="text-link" href="/wallet">View all in Wallet <ArrowRight size={12} /></Link>
                  </div>
                )}
              </>
            ) : (
              <Empty
                text={isFiltered ? 'No withdrawal requests match the current filters.' : 'No withdrawals are waiting for action.'}
                action={isFiltered ? <Btn small variant="secondary" icon={RotateCcw} onClick={resetFilters}>Reset filters</Btn> : undefined}
              />
            )}
          </Card>

          <Card
            title="Recent QR scans"
            className="dash-card"
            action={
              <div className="dash-card-actions">
                <span className="dash-count-pill">{num(filteredScans.length)} scans</span>
                <Link className="text-link" href="/coil-verification?tab=reward-scans">All scans <ArrowRight size={13} /></Link>
              </div>
            }
          >
            <div className="dash-breakdown">
              <span className="dash-mini-pill neutral"><QrCode size={12} /> {num(scanAnalytics.total)} Total Scans</span>
              <span className="dash-mini-pill good"><CheckCircle2 size={12} /> {num(scanAnalytics.valid)} Valid Scans</span>
              <span className="dash-mini-pill bad"><AlertTriangle size={12} /> {num(scanAnalytics.invalid)} Invalid Scans</span>
            </div>

            {shownScans.length ? (
              <>
                <Table headers={['Code', 'Electrician', 'Product', 'Reward', 'Status']} empty={false}>
                  {shownScans.map(s => (
                    <tr
                      key={s.id}
                      className="clickable"
                      onClick={() => router.push(`/coil-verification?tab=reward-scans&open=${s.id}`)}
                    >
                      <td><span className="mono">{s.code}</span><small className="subcell">{s.method} · {s.date}</small></td>
                      <td><PersonLink id={s.electricianId} name={name(s.electricianId)} sub={s.city} /></td>
                      <td>{d.product(s.productId)?.name || <span className="muted">—</span>}</td>
                      <td>
                        {s.cash && s.status === 'Valid'
                          ? <><b>{rs(s.cash)}</b><small className="subcell">+{s.xp} XP</small></>
                          : <span className="muted">—</span>}
                      </td>
                      <td><Status>{s.status}</Status></td>
                    </tr>
                  ))}
                </Table>
                {filteredScans.length > shownScans.length && (
                  <div className="dash-card-foot">
                    <span>Showing {shownScans.length} of {filteredScans.length} matching scans</span>
                    <Link className="text-link" href="/coil-verification?tab=reward-scans">View all scans <ArrowRight size={12} /></Link>
                  </div>
                )}
              </>
            ) : (
              <Empty
                text={isFiltered ? 'No QR or scratch scans match the current filters.' : 'No scans recorded yet.'}
                action={isFiltered ? <Btn small variant="secondary" icon={RotateCcw} onClick={resetFilters}>Reset filters</Btn> : undefined}
              />
            )}
          </Card>
        </div>

        <div className="dash-side-col">
          <Card
            title="Coil reports"
            className="dash-card"
            action={
              <div className="dash-card-actions">
                {reviewCount > 0 && <span className="dash-count-pill urgent">{reviewCount} open</span>}
                <Link className="text-link" href="/coil-verification">Review <ArrowRight size={13} /></Link>
              </div>
            }
          >
            {reviewCount ? (
              <div className="list">
                {filteredFakeReports.slice(0, 5).map(c => (
                  <Link key={c.id} href={`/coil-verification?open=${c.id}`} className="list-row">
                    <span className="list-ico bad"><ShieldAlert size={14} /></span>
                    <span><b>Suspected fake coil · {c.serial}</b><small>{c.city} · {c.note}</small></span>
                    <Status>{c.reportStatus}</Status>
                  </Link>
                ))}
              </div>
            ) : (
              <Empty text={isFiltered ? 'No coil reports match the current filters.' : 'No suspected fake coil reports waiting.'} />
            )}
          </Card>

          <Card
            title="Active campaigns"
            className="dash-card"
            action={
              <div className="dash-card-actions">
                <span className="dash-count-pill">{filteredCampaigns.length} live</span>
                <Link className="text-link" href="/campaigns">Manage <ArrowRight size={13} /></Link>
              </div>
            }
          >
            {filteredCampaigns.length ? (
              <div className="list">
                {filteredCampaigns.map(c => (
                  <Link key={c.id} href={`/campaigns/${c.id}`} className="list-row">
                    <Thumb src={c.image} icon={Megaphone} wide alt={c.titleEn} />
                    <span><b>{c.titleEn}</b><small>{num(c.participants)} participants · ends {c.end}</small></span>
                    <span className="tag">{c.type}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <Empty text={isFiltered ? 'No active campaigns match the current filters.' : 'No campaigns are running.'} />
            )}
          </Card>

          <Card
            title="Recent activity"
            className="dash-card"
            action={<span className="dash-count-pill">{filteredActivity.length} events</span>}
          >
            {filteredActivity.length ? (
              <div className="list">
                {filteredActivity.slice(0, 6).map(a => (
                  <div key={a.id} className="list-row static">
                    <span className={`list-dot ${a.kind}`} />
                    <span><b>{a.text}</b><small>{a.date}</small></span>
                  </div>
                ))}
              </div>
            ) : (
              <Empty text={isFiltered ? 'No recent activity matches the current filters.' : 'No activity recorded yet.'} />
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

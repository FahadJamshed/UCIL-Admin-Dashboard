'use client';
import { useState } from 'react';
import { Bike, CheckCircle2, Pencil, Play, Plus, Shuffle, Trash2 } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import { ActionMenu, Btn, Card, DetailGrid, DetailHeader, Facts, Field, PersonLink, RecordNotFound, Section, Status, Table, Tabs, Toggle, useTab, useToast } from '@/components/ui';
import { num, rs, today } from '@/lib/format';
import { CampaignForm } from './campaigns';

const TABS = ['Overview', 'Prize Tiers', 'Winners', 'Banner'];

export function CampaignDetail({ id }: { id: string }) {
  const d = usePortal(), toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [editing, setEditing] = useState(false);
  const c = d.campaigns.find(x => x.id === id);
  if (!c) return <RecordNotFound what="campaign" back="/campaigns" backLabel="Back to Campaigns" />;
  const save = (changes: Row, msg: string) => { d.update('campaigns', c.id, changes); d.log(`${c.title}: ${msg}`); toast(msg); };
  const prizes = c.prizeTiers.reduce((n: number, t: Row) => n + Number(t.winners), 0);
  return (
    <>
      <DetailHeader back="/campaigns" backLabel="Back to Campaigns" title={c.title}
        badges={<><Status>{c.status}</Status><span className="tag">{c.type}</span><span className="mono">{c.id}</span></>}
        actions={<>
          {['Draft', 'Scheduled'].includes(c.status) && <Btn icon={Play} onClick={() => save({ status: 'Active' }, 'Campaign activated')}>Activate now</Btn>}
          <Btn variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Edit campaign</Btn>
          <ActionMenu items={[{ label: 'End campaign', icon: CheckCircle2, onClick: () => save({ status: 'Completed', banner: { ...c.banner, active: false } }, 'Campaign ended'), hidden: c.status !== 'Active' }]} />
        </>} />
      <Facts items={[['Type', c.type], ['Start', c.start], ['End', c.end], ['Participants', num(c.participants)], ['Prizes', `${prizes} across ${c.prizeTiers.length} tier${c.prizeTiers.length === 1 ? '' : 's'}`], ['Winners selected', c.winners.length], ['Banner', c.banner?.active ? 'Live' : 'Off']]} />
      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ 'Prize Tiers': c.prizeTiers.length, Winners: c.winners.length }} />
      {tab === 'Overview' && (
        <div className="two-col">
          <Card title="Campaign details">
            <DetailGrid items={[['Campaign ID', c.id], ['Type', c.type], ['Start date', c.start], ['End date', c.end], ['Status', <Status key="s">{c.status}</Status>], ['Participants', num(c.participants)]]} />
            <div className="detail-section"><div className="section-title"><h3>Description & rules</h3></div><p className="body-copy">{c.description}</p></div>
          </Card>
          <Card title="Prize summary" action={<button className="text-link" onClick={() => setTab('Prize Tiers')}>Manage tiers</button>}>
            {c.type === 'Ride to Win' && <div className="ride-inline"><span className="ride-icon small"><Bike size={16} /></span><span>Ride to Win lucky draw — every valid reward scan is an entry.</span></div>}
            <Table headers={['Tier', 'Prize', 'Winners', 'Selected']} empty="No prize tiers yet.">
              {c.prizeTiers.map((t: Row) => <tr key={t.id}><td><b>{t.name}</b></td><td>{t.prize}</td><td>{t.winners}</td><td>{c.winners.filter((w: Row) => w.tier === t.name).length}</td></tr>)}
            </Table>
          </Card>
        </div>
      )}
      {tab === 'Prize Tiers' && <Card><PrizeTiers c={c} save={save} /></Card>}
      {tab === 'Winners' && <Card><Winners c={c} save={save} /></Card>}
      {tab === 'Banner' && <Card><Banner c={c} save={save} /></Card>}
      {editing && <CampaignForm c={c} onClose={() => setEditing(false)} />}
    </>
  );
}

function PrizeTiers({ c, save }: { c: Row; save: (r: Row, m: string) => void }) {
  const [edit, setEdit] = useState<Row | 'new' | null>(null);
  return (
    <Section title="Prize tiers" action={<Btn small icon={Plus} onClick={() => setEdit('new')}>Add tier</Btn>}>
      <Table headers={['Tier', 'Prize', 'Winners', '']} empty="No prize tiers configured.">
        {c.prizeTiers.map((t: Row) => (
          <tr key={t.id}><td><b>{t.name}</b></td><td>{t.prize}</td><td>{t.winners}</td>
            <td><div className="row-actions"><button aria-label="Edit tier" onClick={() => setEdit(t)}><Pencil size={14} /></button><button aria-label="Remove tier" disabled={c.winners.some((w: Row) => w.tier === t.name)} title={c.winners.some((w: Row) => w.tier === t.name) ? 'Remove this tier’s winners first' : 'Remove tier'} onClick={() => save({ prizeTiers: c.prizeTiers.filter((x: Row) => x.id !== t.id) }, 'Prize tier removed')}><Trash2 size={14} /></button></div></td></tr>
        ))}
      </Table>
      {edit && <RecordForm title={edit === 'new' ? 'Add prize tier' : 'Edit prize tier'} initial={edit === 'new' ? { winners: 1 } : edit}
        fields={[{ key: 'name', label: 'Tier name', required: true }, { key: 'winners', label: 'Number of winners', type: 'number', required: true }, { key: 'prize', label: 'Prize', required: true, full: true, placeholder: 'e.g. Honda CD 70 or Rs. 10,000 wallet credit' }]}
        onSave={r => save({ prizeTiers: edit === 'new' ? [...c.prizeTiers, { ...r, id: `T${Date.now()}` }] : c.prizeTiers.map((x: Row) => (x.id === r.id ? r : x)) }, 'Prize tier saved')}
        onClose={() => setEdit(null)} />}
    </Section>
  );
}

function Winners({ c, save }: { c: Row; save: (r: Row, m: string) => void }) {
  const d = usePortal();
  const [tier, setTier] = useState(c.prizeTiers[0]?.name || ''), [pick, setPick] = useState('');
  const taken = new Set(c.winners.map((w: Row) => w.electricianId));
  const eligible = d.electricians.filter(e => e.status === 'Active' && e.verification === 'Verified' && !taken.has(e.id));
  const tierDef = c.prizeTiers.find((t: Row) => t.name === tier);
  const tierFull = tierDef && c.winners.filter((w: Row) => w.tier === tier).length >= Number(tierDef.winners);
  const addWinner = (id: string) => {
    if (!id || !tier) return;
    save({ winners: [...c.winners, { id: `WN-${Date.now().toString().slice(-5)}`, electricianId: id, tier, status: 'Selected', date: today() }] }, `Winner selected: ${d.person(id)?.name}`);
    setPick('');
  };
  const setStatus = (w: Row, status: string) => {
    save({ winners: c.winners.map((x: Row) => (x.id === w.id ? { ...x, status } : x)) }, `Winner marked ${status.toLowerCase()}`);
    // Wallet-credit prizes are paid into the app wallet when delivered.
    const credit = Number(String(c.prizeTiers.find((t: Row) => t.name === w.tier)?.prize || '').match(/Rs\.?\s*([\d,]+)/)?.[1]?.replace(/,/g, '') || 0);
    if (status === 'Delivered' && credit) {
      d.postLedger({ electricianId: w.electricianId, type: 'Campaign reward', amount: credit, reference: c.id, note: `${c.title} — ${w.tier}` });
      d.notify(w.electricianId, 'Payment', 'Prize credited', `${rs(credit)} from ${c.title} (${w.tier}) has been added to your wallet.`);
    }
    if (status === 'Notified') d.notify(w.electricianId, 'Redemption', 'You won a prize!', `Congratulations! You won ${w.tier} in ${c.title}.`);
  };
  return (
    <>
      {c.prizeTiers.length > 0 ? (
        <Section title="Select winner">
          <div className="inline-form">
            <Field label="Prize tier"><select className="input" value={tier} onChange={e => setTier(e.target.value)}>{c.prizeTiers.map((t: Row) => <option key={t.id}>{t.name}</option>)}</select></Field>
            <Field label="Electrician"><select className="input" value={pick} onChange={e => setPick(e.target.value)}><option value="">Select eligible electrician</option>{eligible.map(e => <option key={e.id} value={e.id}>{e.name} — {e.city}</option>)}</select></Field>
            <Btn disabled={!pick || !!tierFull} onClick={() => addWinner(pick)}>Add</Btn>
            <Btn variant="secondary" icon={Shuffle} disabled={!eligible.length || !!tierFull} onClick={() => addWinner(eligible[Math.floor(Math.random() * eligible.length)].id)}>Random draw</Btn>
          </div>
          {tierFull && <p className="card-note">All {tierDef.winners} winner slots for “{tier}” are filled.</p>}
        </Section>
      ) : <p className="card-note">Add a prize tier before selecting winners.</p>}
      <Section title="Winners">
        <Table headers={['Winner', 'Tier', 'Selected', 'Status', '']} empty="No winners selected yet.">
          {c.winners.map((w: Row) => {
            const e = d.person(w.electricianId);
            return (
              <tr key={w.id}><td><PersonLink id={w.electricianId} name={e?.name || w.electricianId} sub={e?.phone} /></td><td>{w.tier}</td><td>{w.date}</td><td><Status>{w.status}</Status></td>
                <td><div className="row-actions">
                  {w.status === 'Selected' && <><Btn small onClick={() => setStatus(w, 'Notified')}>Notify</Btn><Btn small variant="ghost" onClick={() => save({ winners: c.winners.filter((x: Row) => x.id !== w.id) }, 'Winner removed')}>Remove</Btn></>}
                  {w.status === 'Notified' && <Btn small onClick={() => setStatus(w, 'Delivered')}>Mark delivered</Btn>}
                </div></td></tr>
            );
          })}
        </Table>
      </Section>
    </>
  );
}

function Banner({ c, save }: { c: Row; save: (r: Row, m: string) => void }) {
  const [b, setB] = useState<Row>(c.banner || { headline: '', subline: '', active: false });
  return (
    <Section title="In-app promotional banner">
      <div className="banner-preview"><small>UCIL USTAAD</small><b>{b.headline || 'Banner headline'}</b><span>{b.subline || 'Supporting line'}</span></div>
      <div className="form-grid">
        <Field label="Headline" full><input className="input" maxLength={40} value={b.headline} onChange={e => setB({ ...b, headline: e.target.value })} /></Field>
        <Field label="Supporting line" full><input className="input" maxLength={50} value={b.subline} onChange={e => setB({ ...b, subline: e.target.value })} /></Field>
      </div>
      <div className="toggle-row"><span><b>Show banner on app home</b><small>Only shown while the campaign is active.</small></span><Toggle on={!!b.active} onChange={v => setB({ ...b, active: v })} label="Show banner" /></div>
      <div className="form-actions"><Btn onClick={() => save({ banner: b }, 'Banner saved')}>Save banner</Btn></div>
    </Section>
  );
}


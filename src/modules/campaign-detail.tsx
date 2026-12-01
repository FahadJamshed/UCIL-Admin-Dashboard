'use client';
import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ImagePlus, Megaphone, Pencil, Play, Plus, Shuffle, Trash2 } from 'lucide-react';
import { ImageField, Thumb } from '@/components/image-field';
import { Row, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import { ActionMenu, Btn, Card, DetailGrid, DetailHeader, Facts, Field, PersonLink, RecordNotFound, Section, Status, Table, Tabs, Toggle, useTab, useToast } from '@/components/ui';
import { num, rs, today } from '@/lib/format';
import { CampaignForm } from './campaigns';

const TABS = ['Overview', 'App Content', 'Prize Tiers', 'Winners'];
const COPY: [string, string][] = [['badge', 'Badge'], ['title', 'Title'], ['subtitle', 'Subtitle'], ['highlight', 'Highlight'], ['period', 'Period label'], ['cta', 'Button text'], ['description', 'Description & rules']];

/** Cash amount in a prize like "PKR 15,000 Cash Bonus" or "Rs. 10,000 wallet credit". */
export const prizeCash = (prize: string) => Number(String(prize || '').match(/(?:PKR|Rs\.?)\s*([\d,]+)/i)?.[1]?.replace(/,/g, '') || 0);

const pickContent = (x: Row) => Object.fromEntries([...COPY.flatMap(([k]) => [`${k}En`, `${k}Ur`]), 'image', 'showOnHome'].map(k => [k, x[k] ?? '']));

export function CampaignDetail({ id }: { id: string }) {
  const d = usePortal(), toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [editing, setEditing] = useState(false);
  const [heroBroken, setHeroBroken] = useState(false);
  const c = d.campaigns.find(x => x.id === id);
  useEffect(() => { setHeroBroken(false); }, [c?.image]);
  if (!c) return <RecordNotFound what="campaign" back="/campaigns" backLabel="Back to Campaigns" />;
  const save = (changes: Row, msg: string) => { d.update('campaigns', c.id, changes); d.log(`${c.titleEn}: ${msg}`); toast(msg); };
  const prizes = c.prizeTiers.reduce((n: number, t: Row) => n + Number(t.quantity || 0), 0);
  return (
    <>
      <DetailHeader back="/campaigns" backLabel="Back to Campaigns" title={c.titleEn}
        media={<Thumb src={c.image} icon={Megaphone} wide size="lg" alt={c.titleEn} />}
        badges={<><Status>{c.status}</Status><span className="tag">{c.type}</span><span className="mono">{c.id}</span></>}
        actions={<>
          {['Draft', 'Scheduled'].includes(c.status) && <Btn icon={Play} onClick={() => save({ status: 'Active' }, 'Campaign activated')}>Activate now</Btn>}
          <Btn variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Edit campaign</Btn>
          <ActionMenu items={[{ label: 'End campaign', icon: CheckCircle2, onClick: () => save({ status: 'Completed', showOnHome: false }, 'Campaign ended'), hidden: c.status !== 'Active' }]} />
        </>} />
      <Facts items={[['Type', c.type === 'Reward multiplier' ? `${c.multiplier}x · ${c.multiplierCategory || 'All products'}` : c.type], ['Period', c.periodEn || '—'], ['Dates', `${c.start} – ${c.end}`], ['Participants', num(c.participants)], ['Prizes', c.prizeTiers.length ? `${prizes} across ${c.prizeTiers.length} tier${c.prizeTiers.length === 1 ? '' : 's'}` : '—'], ['App home', c.showOnHome ? 'Shown' : 'Hidden']]} />
      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ 'Prize Tiers': c.prizeTiers.length, Winners: c.winners.length }} />
      {tab === 'Overview' && (
        <div className="two-col">
          <Card title="Campaign details">
            {c.image && !heroBroken ? (
              <div className="campaign-hero">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={c.image} alt={c.titleEn} onError={() => setHeroBroken(true)} /></div>
            ) : (
              <div className="campaign-hero-empty">
                <ImagePlus size={22} />
                <b>No campaign banner image</b>
                <small>Upload a 2:1 banner (1200 × 600 recommended) for the app home carousel.</small>
                <Btn small variant="secondary" onClick={() => setTab('App Content')}>Upload banner</Btn>
              </div>
            )}
            <DetailGrid items={[['Title (English)', c.titleEn], ['Title (Urdu)', <span key="u" dir="rtl" className="urdu">{c.titleUr}</span>], ['Type', c.type], ['Start date', c.start], ['End date', c.end], ['Status', <Status key="s">{c.status}</Status>]]} />
            <div className="detail-section"><div className="section-title"><h3>Description & rules</h3></div><p className="body-copy">{c.descriptionEn || '—'}</p></div>
            {c.type === 'Reward multiplier' && <div className="callout warning top-gap"><AlertTriangle size={16} /><span>The current app shows this multiplier as text only. Scan rewards are not doubled until the app’s reward logic reads this setting.</span></div>}
          </Card>
          <Card title="Prize summary" action={<button className="text-link" onClick={() => setTab('Prize Tiers')}>Manage tiers</button>}>
            <Table headers={['Tier', 'Prize', 'Qty', 'Min. coils', 'Selected']} empty="No prize tiers yet.">
              {c.prizeTiers.map((t: Row) => <tr key={t.id}><td><b>{t.tierEn}</b></td><td>{t.prizeEn}</td><td>{t.quantity || '—'}</td><td>{t.minScans || '—'}</td><td>{c.winners.filter((w: Row) => w.tier === t.id).length}</td></tr>)}
            </Table>
          </Card>
        </div>
      )}
      {tab === 'App Content' && <Card><AppContent c={c} save={save} /></Card>}
      {tab === 'Prize Tiers' && <Card><PrizeTiers c={c} save={save} /></Card>}
      {tab === 'Winners' && <Card><Winners c={c} save={save} /></Card>}
      {editing && <CampaignForm c={c} onClose={() => setEditing(false)} />}
    </>
  );
}

/** English / Urdu copy for every campaign text the app shows, with a live spotlight preview. */
function AppContent({ c, save }: { c: Row; save: (r: Row, m: string) => void }) {
  const [f, setF] = useState<Row>(() => pickContent(c));
  const [lang, setLang] = useState<'En' | 'Ur'>('En');
  const [spotBroken, setSpotBroken] = useState(false);

  const syncedSnapshot = JSON.stringify(pickContent(c));
  useEffect(() => {
    setF(pickContent(c));
  }, [syncedSnapshot]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setSpotBroken(false);
  }, [f.image]);

  const dirty = JSON.stringify(f) !== syncedSnapshot;
  const set = (k: string, v: unknown) => setF(x => ({ ...x, [k]: v }));
  const hasBanner = Boolean(f.image) && !spotBroken;
  return (
    <>
      <Section title="App spotlight preview" action={<div className="seg"><button className={lang === 'En' ? 'active' : ''} onClick={() => setLang('En')}>English</button><button className={lang === 'Ur' ? 'active' : ''} onClick={() => setLang('Ur')}>اردو</button></div>}>
        {f.image && !spotBroken && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={f.image} alt="" hidden onError={() => setSpotBroken(true)} />
        )}
        <div className={`spotlight${hasBanner ? ' has-image' : ''}`} dir={lang === 'Ur' ? 'rtl' : 'ltr'} style={hasBanner ? { backgroundImage: `linear-gradient(90deg, #0b0d12e6, #0b0d1240), url("${f.image}")` } : undefined}>
          <div className="spot-top">{f[`badge${lang}`] && <span className="spot-badge">{f[`badge${lang}`]}</span>}{f[`period${lang}`] && <span className="spot-period">{f[`period${lang}`]}</span>}</div>
          <b>{f[`title${lang}`] || 'Campaign title'}</b>
          <span>{f[`subtitle${lang}`] || 'Subtitle'}</span>
          {f[`highlight${lang}`] && <em>{f[`highlight${lang}`]}</em>}
          <span className="spot-cta">{f[`cta${lang}`] || 'Button'}</span>
        </div>
      </Section>
      <Section title="Banner image">
        <ImageField value={f.image} shape="wide" onChange={v => set('image', v)} hint="Wide image, 1200 × 600 (2:1) recommended. Shown behind the campaign text in the app." />
      </Section>
      <Section title="Text shown in the app">
        <div className="bilingual">
          <div className="bi-head"><span /><b>English</b><b>Urdu</b></div>
          {COPY.map(([k, label]) => (
            <div key={k} className="bi-row">
              <span>{label}</span>
              {k === 'description'
                ? <><textarea className="input" rows={3} value={f[`${k}En`]} onChange={e => set(`${k}En`, e.target.value)} aria-label={`${label} English`} /><textarea className="input" rows={3} dir="rtl" value={f[`${k}Ur`]} onChange={e => set(`${k}Ur`, e.target.value)} aria-label={`${label} Urdu`} /></>
                : <><input className="input" value={f[`${k}En`]} onChange={e => set(`${k}En`, e.target.value)} aria-label={`${label} English`} /><input className="input" dir="rtl" value={f[`${k}Ur`]} onChange={e => set(`${k}Ur`, e.target.value)} aria-label={`${label} Urdu`} /></>}
            </div>
          ))}
        </div>
      </Section>
      <div className="toggle-row"><span><b>Show in app home carousel</b><small>Active campaigns with this on appear in the Home slider.</small></span><Toggle on={!!f.showOnHome} onChange={v => set('showOnHome', v)} label="Show on home" /></div>
      <div className="form-actions">{dirty && <span className="muted">Unsaved changes</span>}<Btn variant="secondary" disabled={!dirty} onClick={() => setF(pickContent(c))}>Discard</Btn><Btn disabled={!dirty || !f.titleEn?.trim() || !f.titleUr?.trim()} onClick={() => save(f, 'App content saved')}>Save app content</Btn></div>
    </>
  );
}

function PrizeTiers({ c, save }: { c: Row; save: (r: Row, m: string) => void }) {
  const [edit, setEdit] = useState<Row | 'new' | null>(null);
  const hasWinners = (t: Row) => c.winners.some((w: Row) => w.tier === t.id);
  return (
    <Section title="Prize tiers" action={<Btn small icon={Plus} onClick={() => setEdit('new')}>Add tier</Btn>}>
      <Table headers={['Tier', 'Prize', 'Quantity', 'Min. verified coils', '']} empty="No prize tiers configured.">
        {c.prizeTiers.map((t: Row) => (
          <tr key={t.id}>
            <td><b>{t.tierEn}</b><small className="subcell urdu" dir="rtl">{t.tierUr}</small></td>
            <td>{t.prizeEn}<small className="subcell urdu" dir="rtl">{t.prizeUr}</small></td>
            <td>{t.quantity || '—'}</td><td>{t.minScans || '—'}</td>
            <td><div className="row-actions"><button aria-label="Edit tier" onClick={() => setEdit(t)}><Pencil size={14} /></button><button aria-label="Remove tier" disabled={hasWinners(t)} title={hasWinners(t) ? 'Remove this tier’s winners first' : 'Remove tier'} onClick={() => save({ prizeTiers: c.prizeTiers.filter((x: Row) => x.id !== t.id) }, 'Prize tier removed')}><Trash2 size={14} /></button></div></td>
          </tr>
        ))}
      </Table>
      {edit && <RecordForm title={edit === 'new' ? 'Add prize tier' : 'Edit prize tier'} initial={edit === 'new' ? { quantity: 1, minScans: 0 } : edit}
        fields={[
          { key: 'tierEn', label: 'Tier name (English)', required: true },
          { key: 'tierUr', label: 'Tier name (Urdu)', required: true, dir: 'rtl' },
          { key: 'prizeEn', label: 'Prize (English)', required: true, placeholder: 'e.g. Honda CG 125 or PKR 15,000 Cash Bonus' },
          { key: 'prizeUr', label: 'Prize (Urdu)', required: true, dir: 'rtl' },
          { key: 'quantity', label: 'Number of prizes', type: 'number', required: true },
          { key: 'minScans', label: 'Minimum verified coils to qualify', type: 'number', hint: '0 = no minimum' },
        ]}
        onSave={r => save({ prizeTiers: edit === 'new' ? [...c.prizeTiers, { ...r, id: `T${Date.now()}` }] : c.prizeTiers.map((x: Row) => (x.id === r.id ? r : x)) }, 'Prize tier saved')}
        onClose={() => setEdit(null)} />}
    </Section>
  );
}

function Winners({ c, save }: { c: Row; save: (r: Row, m: string) => void }) {
  const d = usePortal();
  const [tierId, setTierId] = useState(c.prizeTiers[0]?.id || ''), [pick, setPick] = useState(''), [cycle, setCycle] = useState(new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
  const tier = c.prizeTiers.find((t: Row) => t.id === tierId);
  const taken = new Set(c.winners.map((w: Row) => w.electricianId));
  // Same exclusions the app's draw needs: active, not blocked or hidden for fraud, and enough verified coils for the tier.
  const eligible = d.electricians.filter(e => e.status === 'Active' && !e.leaderboardHidden && !taken.has(e.id) && Number(e.verifiedScans) >= Number(tier?.minScans || 0));
  const tierFull = tier && Number(tier.quantity) > 0 && c.winners.filter((w: Row) => w.tier === tierId).length >= Number(tier.quantity);
  const tierOf = (w: Row) => c.prizeTiers.find((t: Row) => t.id === w.tier);
  const addWinner = (id: string) => {
    if (!id || !tierId) return;
    save({ winners: [...c.winners, { id: `WN-${Date.now().toString().slice(-5)}`, electricianId: id, tier: tierId, status: 'Selected', date: today(), cycle, published: false }] }, `Winner selected: ${d.person(id)?.name}`);
    setPick('');
  };
  const update = (w: Row, changes: Row, msg: string) => save({ winners: c.winners.map((x: Row) => (x.id === w.id ? { ...x, ...changes } : x)) }, msg);
  const setStatus = (w: Row, status: string) => {
    const t = tierOf(w);
    update(w, { status }, `Winner marked ${status.toLowerCase()}`);
    const cash = prizeCash(t?.prizeEn);
    if (status === 'Delivered' && cash) {
      d.postLedger({ electricianId: w.electricianId, type: 'Campaign bonus', amount: cash, reference: c.id, note: `${c.titleEn}, ${t?.tierEn}` });
      d.notify(w.electricianId, 'Payment', 'Prize credited', `${rs(cash)} from ${c.titleEn} (${t?.tierEn}) has been added to your wallet.`);
    }
    if (status === 'Notified') d.notify(w.electricianId, 'Redemption', 'You won a prize!', `Congratulations! You won ${t?.prizeEn} (${t?.tierEn}) in ${c.titleEn}.`);
  };
  return (
    <>
      {c.prizeTiers.length > 0 ? (
        <Section title="Select winner">
          <div className="inline-form">
            <Field label="Prize tier"><select className="input" value={tierId} onChange={e => { setTierId(e.target.value); setPick(''); }}>{c.prizeTiers.map((t: Row) => <option key={t.id} value={t.id}>{t.tierEn} · {t.prizeEn}</option>)}</select></Field>
            <Field label="Draw cycle"><input className="input" value={cycle} onChange={e => setCycle(e.target.value)} /></Field>
            <Field label={`Eligible electrician (${eligible.length})`}><select className="input" value={pick} onChange={e => setPick(e.target.value)}><option value="">Select…</option>{eligible.map(e => <option key={e.id} value={e.id}>{e.name} · {e.city} · {e.verifiedScans} coils</option>)}</select></Field>
            <Btn disabled={!pick || !!tierFull} onClick={() => addWinner(pick)}>Add</Btn>
            <Btn variant="secondary" icon={Shuffle} disabled={!eligible.length || !!tierFull} onClick={() => addWinner(eligible[Math.floor(Math.random() * eligible.length)].id)}>Random draw</Btn>
          </div>
          <p className="card-note">{tier?.minScans ? `Only active electricians with at least ${tier.minScans} verified coils are eligible. ` : ''}Blocked accounts and accounts hidden from the leaderboard are excluded.{tierFull ? ` All ${tier.quantity} prizes in this tier are assigned.` : ''}</p>
        </Section>
      ) : <p className="card-note">Add a prize tier before selecting winners.</p>}
      <Section title="Winners">
        <Table headers={['Winner', 'Tier / prize', 'Cycle', 'CNIC', 'Status', 'Shown in app', '']} empty="No winners selected yet.">
          {c.winners.map((w: Row) => {
            const e = d.person(w.electricianId), t = tierOf(w);
            const physical = !prizeCash(t?.prizeEn);
            const needsCnic = physical && e?.cnicStatus !== 'Verified';
            return (
              <tr key={w.id}>
                <td><PersonLink id={w.electricianId} name={e?.name || w.electricianId} sub={e?.city} /></td>
                <td>{t?.tierEn || w.tier}<small className="subcell">{t?.prizeEn}</small></td><td>{w.cycle}<small className="subcell">{w.date}</small></td>
                <td><Status>{e?.cnicStatus || 'Not submitted'}</Status></td><td><Status>{w.status}</Status></td>
                <td><Toggle on={!!w.published} label="Show in Recent Verified Winners" onChange={v => update(w, { published: v }, v ? 'Winner published in the app' : 'Winner hidden from the app')} /></td>
                <td><div className="row-actions">
                  {w.status === 'Selected' && <><Btn small onClick={() => setStatus(w, 'Notified')}>Notify</Btn><Btn small variant="ghost" onClick={() => save({ winners: c.winners.filter((x: Row) => x.id !== w.id) }, 'Winner removed')}>Remove</Btn></>}
                  {w.status === 'Notified' && <Btn small disabled={needsCnic} title={needsCnic ? 'Verify the winner’s CNIC on their profile before delivering a physical prize' : ''} onClick={() => setStatus(w, 'Delivered')}>{physical ? 'Mark delivered' : 'Credit & deliver'}</Btn>}
                </div></td>
              </tr>
            );
          })}
        </Table>
        <p className="card-note">Published winners appear in the app’s “Recent Verified Winners” list. Cash prizes are credited to the wallet when delivered; physical prizes need a verified CNIC.</p>
      </Section>
    </>
  );
}

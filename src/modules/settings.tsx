'use client';
import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { Btn, Card, ConfirmDialog, Field, PageHead, ToggleRow, useToast } from '@/components/ui';

type NumField = { key: string; label: string; hint?: string; min?: number };
type Def = { id: string; title: string; desc: string; nums?: NumField[]; toggles?: { key: string; title: string; desc?: string }[]; selects?: { key: string; label: string; options: string[] }[]; texts?: { key: string; label: string }[]; check?: (f: Row) => string | null };

const SECTIONS: Def[] = [
  { id: 'general', title: 'General', desc: 'Basic app information.',
    texts: [{ key: 'appName', label: 'App name' }], selects: [{ key: 'currency', label: 'Currency', options: ['PKR'] }, { key: 'timezone', label: 'Timezone', options: ['Asia/Karachi'] }],
    toggles: [{ key: 'maintenance', title: 'Maintenance mode', desc: 'Shows a maintenance screen in the app and pauses scanning and withdrawals.' }] },
  { id: 'rewards', title: 'Rewards', desc: 'Global switches for cash and XP rewards.',
    toggles: [{ key: 'rewardsEnabled', title: 'Cash rewards enabled', desc: 'When off, scans are recorded but no cash is credited.' }, { key: 'xpEnabled', title: 'XP & ranking enabled' }],
    nums: [{ key: 'dailyCashCap', label: 'Daily cash reward cap per electrician (Rs.)', min: 0 }] },
  { id: 'qr', title: 'QR & Scan Rules', desc: 'Fraud controls for reward scans and coil checks.',
    nums: [{ key: 'maxScansPerDay', label: 'Max reward scans per day', min: 1 }, { key: 'duplicateWindowHours', label: 'Duplicate scan window (hours)', min: 0 }, { key: 'autoFlagScansPer10Min', label: 'Auto-flag after N scans in 10 minutes', min: 1 }],
    toggles: [{ key: 'allowDamagedReview', title: 'Accept damaged scratch codes for review', desc: 'Electricians can submit a photo of unreadable codes.' }, { key: 'coilCheckEnabled', title: 'Coil authenticity check enabled' }] },
  { id: 'withdrawals', title: 'Withdrawal Rules', desc: 'Limits and payout methods offered in the app. Payouts are processed manually.',
    nums: [{ key: 'min', label: 'Minimum withdrawal (Rs.)', min: 1 }, { key: 'max', label: 'Maximum withdrawal (Rs.)', min: 1 }, { key: 'perDayRequests', label: 'Requests allowed per day', min: 1 }, { key: 'slaDays', label: 'Payout target (working days)', min: 1 }],
    toggles: [{ key: 'jazzcash', title: 'JazzCash' }, { key: 'easypaisa', title: 'EasyPaisa' }, { key: 'bank', title: 'Bank transfer' }],
    check: f => (Number(f.min) > Number(f.max) ? 'Minimum withdrawal cannot exceed the maximum.' : !f.jazzcash && !f.easypaisa && !f.bank ? 'Enable at least one payout method.' : null) },
  { id: 'language', title: 'Language', desc: 'Languages available in the app.',
    selects: [{ key: 'default', label: 'Default language', options: ['Urdu', 'English'] }],
    toggles: [{ key: 'urduEnabled', title: 'Urdu' }, { key: 'englishEnabled', title: 'English' }],
    check: f => (!f.urduEnabled && !f.englishEnabled ? 'At least one language must be enabled.' : (f.default === 'Urdu' && !f.urduEnabled) || (f.default === 'English' && !f.englishEnabled) ? 'The default language must be enabled.' : null) },
];

export default function Settings() {
  const d = usePortal(), toast = useToast();
  const [resetting, setResetting] = useState(false);
  return (
    <>
      <PageHead title="Settings" sub="App-wide rules for rewards, scanning, withdrawals and language." />
      <div className="chips anchors">{SECTIONS.map(s => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}</div>
      {SECTIONS.map(s => <SettingsSection key={`${s.id}:${JSON.stringify(d.settings[s.id])}`} def={s} />)}
      <Card className="danger-zone">
        <div className="toggle-row"><span><b>Reset demo data</b><small>Restores every record in this browser to the original sample data.</small></span><Btn variant="secondary" icon={RotateCcw} onClick={() => setResetting(true)}>Reset</Btn></div>
      </Card>
      {resetting && <ConfirmDialog title="Reset all demo data?" message="All changes made in this browser will be lost." confirmLabel="Reset data" danger onConfirm={() => { d.reset(); toast('Demo data reset'); }} onClose={() => setResetting(false)} />}
    </>
  );
}

function SettingsSection({ def }: { def: Def }) {
  const d = usePortal(), toast = useToast();
  const saved = d.settings[def.id] as Row;
  const [f, setF] = useState<Row>(saved);
  const [err, setErr] = useState('');
  const dirty = JSON.stringify(f) !== JSON.stringify(saved);
  const save = () => {
    const bad = def.nums?.find(n => f[n.key] === '' || isNaN(Number(f[n.key])) || Number(f[n.key]) < (n.min ?? 0));
    if (bad) return setErr(`${bad.label} must be at least ${bad.min ?? 0}.`);
    const out = { ...f };
    def.nums?.forEach(n => { out[n.key] = Number(out[n.key]); });
    const custom = def.check?.(out);
    if (custom) return setErr(custom);
    d.setSection('settings', def.id, out); d.log(`Updated ${def.title} settings`); toast(`${def.title} settings saved`); setErr('');
  };
  return (
    <Card className="settings-card">
      <div id={def.id} className="anchor" />
      <div className="settings-head"><div><h3>{def.title}</h3><p>{def.desc}</p></div>{dirty && <span className="tag">Unsaved</span>}</div>
      {(def.texts || def.selects || def.nums) && (
        <div className="form-grid">
          {def.texts?.map(t => <Field key={t.key} label={t.label}><input className="input" value={f[t.key]} onChange={e => setF({ ...f, [t.key]: e.target.value })} /></Field>)}
          {def.selects?.map(s => <Field key={s.key} label={s.label}><select className="input" value={f[s.key]} onChange={e => setF({ ...f, [s.key]: e.target.value })}>{s.options.map(o => <option key={o}>{o}</option>)}</select></Field>)}
          {def.nums?.map(n => <Field key={n.key} label={n.label} hint={n.hint}><input className="input" type="number" min={n.min ?? 0} value={f[n.key]} onChange={e => setF({ ...f, [n.key]: e.target.value })} /></Field>)}
        </div>
      )}
      {def.toggles?.map(t => <ToggleRow key={t.key} title={t.title} desc={t.desc} on={!!f[t.key]} onChange={v => setF({ ...f, [t.key]: v })} />)}
      {err && <p className="error-msg">{err}</p>}
      <div className="form-actions"><Btn variant="secondary" disabled={!dirty} onClick={() => { setF(saved); setErr(''); }}>Discard</Btn><Btn disabled={!dirty} onClick={save}>Save changes</Btn></div>
    </Card>
  );
}

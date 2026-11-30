'use client';
import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { Btn, Card, ConfirmDialog, Field, PageHead, ToggleRow, useToast } from '@/components/ui';

type NumField = { key: string; label: string; hint?: string; min?: number; max?: number };
type Def = {
  id: string; title: string; desc: string; nums?: NumField[]; toggles?: { key: string; title: string; desc?: string }[];
  selects?: { key: string; label: string; options: string[] }[]; lists?: { key: string; label: string; hint?: string }[]; check?: (f: Row) => string | null;
};

// Every setting here maps to a rule the app enforces today (values taken from the app's code).
const SECTIONS: Def[] = [
  { id: 'qr', title: 'QR & Scan Rules', desc: 'Fraud controls for reward scans (QR + scratch) and the coil authenticity check.',
    nums: [{ key: 'rateLimitScans', label: 'Max scans per electrician in the window', min: 1, hint: 'App default: 15' }, { key: 'rateLimitWindowSec', label: 'Rate-limit window (seconds)', min: 10, hint: 'App default: 60. Extra scans show “Rate limited”.' }],
    toggles: [{ key: 'allowDamagedReview', title: 'Send damaged codes to manual review', desc: 'Damaged or pending codes appear in Coil Verification → Flagged / Review.' }, { key: 'coilCheckEnabled', title: 'Asal ki Pehchan Krn (coil authenticity check) enabled', desc: 'The Genuine or Fake card on the app Home screen.' }] },
  { id: 'withdrawals', title: 'Withdrawal Rules', desc: 'Limits and banks offered in the app’s Request Withdraw sheet. Payouts are sent manually to the electrician’s bank account.',
    nums: [{ key: 'min', label: 'Minimum withdrawal (PKR)', min: 1 }, { key: 'max', label: 'Maximum withdrawal (PKR)', min: 1 }, { key: 'fee', label: 'Fee (PKR)', min: 0, hint: 'App shows Fee PKR 0' }, { key: 'slaDays', label: 'Payout target (business days)', min: 1, hint: 'App says 1–2 business days' }],
    lists: [{ key: 'banks', label: 'Banks & wallets in the Add Bank Account list', hint: 'One per line. JazzCash and Easypaisa are entered as banks. Keep “Other Bank” last so electricians can type a name.' }],
    check: f => (Number(f.min) > Number(f.max) ? 'Minimum withdrawal cannot exceed the maximum.' : !f.banks?.length ? 'Add at least one bank.' : null) },
  { id: 'calculator', title: 'Cable Calculator Discount', desc: 'Discount electricians can apply on quotations in the app’s Cable Calculator.',
    toggles: [{ key: 'discountCapEnabled', title: 'Limit quotation discount', desc: 'Off = electricians can enter 0–100% (current app behaviour). On = capped at the default below, or the electrician’s own limit set on their profile.' }],
    nums: [{ key: 'defaultMaxDiscount', label: 'Default max discount (%)', min: 0, max: 100 }] },
  { id: 'security', title: 'Account Security', desc: 'Login and OTP rules for electrician accounts.',
    nums: [{ key: 'maxLoginAttempts', label: 'Failed logins before lockout', min: 1, hint: 'App default: 5' }, { key: 'lockoutMinutes', label: 'Lockout duration (minutes)', min: 1, hint: 'App default: 5. Admins can unlock from the electrician profile.' }, { key: 'otpResendSeconds', label: 'OTP resend wait (seconds)', min: 10, hint: 'App default: 30' }] },
  { id: 'language', title: 'Language', desc: 'Languages available in the app (English LTR, Urdu RTL).',
    selects: [{ key: 'default', label: 'Default language on first launch', options: ['Urdu', 'English'] }],
    toggles: [{ key: 'urduEnabled', title: 'Urdu' }, { key: 'englishEnabled', title: 'English' }],
    check: f => (!f.urduEnabled && !f.englishEnabled ? 'At least one language must be enabled.' : (f.default === 'Urdu' && !f.urduEnabled) || (f.default === 'English' && !f.englishEnabled) ? 'The default language must be enabled.' : null) },
];

export default function Settings() {
  const d = usePortal(), toast = useToast();
  const [resetting, setResetting] = useState(false);
  return (
    <>
      <PageHead title="Settings" sub="App-wide rules for scanning, withdrawals, the cable calculator, account security and language. Referral rules live under Referrals." />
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
  const toForm = (x: Row) => ({ ...x, ...Object.fromEntries((def.lists || []).map(l => [l.key, (x[l.key] || []).join('\n')])) });
  const [f, setF] = useState<Row>(toForm(saved));
  const [err, setErr] = useState('');
  const dirty = JSON.stringify(f) !== JSON.stringify(toForm(saved));
  const save = () => {
    const bad = def.nums?.find(n => f[n.key] === '' || isNaN(Number(f[n.key])) || Number(f[n.key]) < (n.min ?? 0) || (n.max !== undefined && Number(f[n.key]) > n.max));
    if (bad) return setErr(`${bad.label} must be ${bad.max !== undefined ? `between ${bad.min ?? 0} and ${bad.max}` : `at least ${bad.min ?? 0}`}.`);
    const out: Row = { ...f };
    def.nums?.forEach(n => { out[n.key] = Number(out[n.key]); });
    def.lists?.forEach(l => { out[l.key] = String(out[l.key] || '').split('\n').map(s => s.trim()).filter(Boolean); });
    const custom = def.check?.(out);
    if (custom) return setErr(custom);
    d.setSection('settings', def.id, out); d.log(`Updated ${def.title} settings`); toast(`${def.title} settings saved`); setErr('');
  };
  return (
    <Card className="settings-card">
      <div id={def.id} className="anchor" />
      <div className="settings-head"><div><h3>{def.title}</h3><p>{def.desc}</p></div>{dirty && <span className="tag">Unsaved</span>}</div>
      {def.toggles?.map(t => <ToggleRow key={t.key} title={t.title} desc={t.desc} on={!!f[t.key]} onChange={v => setF({ ...f, [t.key]: v })} />)}
      {(def.selects || def.nums) && (
        <div className="form-grid">
          {def.selects?.map(s => <Field key={s.key} label={s.label}><select className="input" value={f[s.key]} onChange={e => setF({ ...f, [s.key]: e.target.value })}>{s.options.map(o => <option key={o}>{o}</option>)}</select></Field>)}
          {def.nums?.map(n => <Field key={n.key} label={n.label} hint={n.hint}><input className="input" type="number" min={n.min ?? 0} max={n.max} value={f[n.key]} onChange={e => setF({ ...f, [n.key]: e.target.value })} /></Field>)}
        </div>
      )}
      {def.lists?.map(l => <div key={l.key} className="top-gap"><Field label={l.label} hint={l.hint} full><textarea className="input" rows={8} value={f[l.key]} onChange={e => setF({ ...f, [l.key]: e.target.value })} /></Field></div>)}
      {err && <p className="error-msg">{err}</p>}
      <div className="form-actions"><Btn variant="secondary" disabled={!dirty} onClick={() => { setF(toForm(saved)); setErr(''); }}>Discard</Btn><Btn disabled={!dirty} onClick={save}>Save changes</Btn></div>
    </Card>
  );
}

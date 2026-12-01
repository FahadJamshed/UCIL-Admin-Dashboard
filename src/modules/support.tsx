'use client';
import { useState } from 'react';
import { ArrowDown, ArrowUp, Mail, Pencil, Phone, Plus, Trash2 } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import { Btn, Card, ConfirmDialog, Empty, Field, PageHead, Status, Tabs, Toggle, useTab, useToast } from '@/components/ui';
import { today } from '@/lib/format';

const TABS = ['Helpline', 'English FAQs', 'Urdu FAQs', 'Terms & Conditions', 'Privacy Policy'];

export default function Support() {
  const [tab, setTab] = useTab(TABS);
  return (
    <>
      <PageHead title="Support & Content" sub="Help & Support sheet (helpline + FAQs), and the Terms of Service and Privacy Policy shown at signup." />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'Helpline' && <Contact />}
      {tab === 'English FAQs' && <Faqs lang="en" />}
      {tab === 'Urdu FAQs' && <Faqs lang="ur" />}
      {tab === 'Terms & Conditions' && <Legal section="terms" title="Terms & Conditions" />}
      {tab === 'Privacy Policy' && <Legal section="privacy" title="Privacy Policy" />}
    </>
  );
}

function phoneHref(raw: string) {
  const clean = String(raw || '').replace(/\s*[–—-]\s*\d{1,2}\s*$/, '').split(/[,/]/)[0] || '';
  const digits = clean.replace(/[^\d+]/g, '');
  return digits ? `tel:${digits}` : '';
}

function Contact() {
  const d = usePortal(), toast = useToast();
  const [f, setF] = useState<Row>(d.content.contact);
  const tel = phoneHref(String(f.helpline || ''));
  const email = String(f.email || '').trim();
  const mailto = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? `mailto:${email}` : '';
  const save = () => {
    if (!String(f.company || '').trim()) return toast('Company name is required');
    if (!String(f.helpline || '').trim()) return toast('Helpline number is required');
    if (email && !mailto) return toast('Enter a valid email address');
    if (!String(f.address || '').trim()) return toast('Address is required');
    d.setSection('content', 'contact', { ...f, company: String(f.company).trim(), helpline: String(f.helpline).trim(), email, address: String(f.address).trim() });
    d.log('Updated support contact details'); toast('Support contact saved');
  };
  return (
    <Card title="Helpline & official contact" action={
      <div className="row-actions">
        {tel && <a className="text-link" href={tel}><Phone size={13} /> Call helpline</a>}
        {mailto && <a className="text-link" href={mailto}><Mail size={13} /> Send email</a>}
      </div>
    }>
      <p className="card-note">Official UCIL contact details shown on the app’s Help & Support sheet and “Call UCIL Helpline” action.</p>
      <div className="form-grid">
        <Field label="Company name"><input className="input" value={f.company || ''} onChange={e => setF({ ...f, company: e.target.value })} /></Field>
        <Field label="Support hours"><input className="input" value={f.hours || ''} onChange={e => setF({ ...f, hours: e.target.value })} /></Field>
        <Field label="Helpline / phone (Call UCIL Support button)" hint={tel ? <a className="text-link" href={tel}>Call {f.helpline}</a> : undefined}><input className="input" value={f.helpline || ''} onChange={e => setF({ ...f, helpline: e.target.value })} /></Field>
        <Field label="Official email" hint={mailto ? <a className="text-link" href={mailto}>{email}</a> : undefined}><input className="input" type="email" value={f.email || ''} onChange={e => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Head office address" full><input className="input" value={f.address || ''} onChange={e => setF({ ...f, address: e.target.value })} /></Field>
      </div>
      <div className="form-actions"><Btn onClick={save}>Save contact details</Btn></div>
    </Card>
  );
}

function Faqs({ lang }: { lang: 'en' | 'ur' }) {
  const d = usePortal(), toast = useToast();
  const [edit, setEdit] = useState<Row | 'new' | null>(null);
  const [del, setDel] = useState<Row | null>(null);
  const list = d.faqs.filter(f => f.lang === lang);
  const rtl = lang === 'ur';
  // Reorder by swapping two FAQs' positions within the full list.
  const move = (i: number, dir: -1 | 1) => {
    const a = list[i], b = list[i + dir];
    if (!a || !b) return;
    const all = [...d.faqs], ia = all.indexOf(a), ib = all.indexOf(b);
    [all[ia], all[ib]] = [all[ib], all[ia]];
    d.setCollection('faqs', all);
  };
  return (
    <Card title={`${rtl ? 'Urdu' : 'English'} FAQs`} action={<Btn small icon={Plus} onClick={() => setEdit('new')}>Add FAQ</Btn>}>
      {list.length ? (
        <div className="faq-list">
          {list.map((f, i) => (
            <div key={f.id} className="faq-row">
              <div className="faq-order"><button aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={13} /></button><button aria-label="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)}><ArrowDown size={13} /></button></div>
              <div className="faq-text" dir={rtl ? 'rtl' : 'ltr'}><b>{f.question}</b><p>{f.answer}</p></div>
              <div className="faq-actions">
                <Status>{f.status}</Status>
                <Toggle on={f.status === 'Published'} label="Published" onChange={v => { d.update('faqs', f.id, { status: v ? 'Published' : 'Draft' }); toast(v ? 'FAQ published' : 'FAQ unpublished'); }} />
                <button className="icon-btn" aria-label="Edit FAQ" onClick={() => setEdit(f)}><Pencil size={14} /></button>
                <button className="icon-btn" aria-label="Delete FAQ" onClick={() => setDel(f)}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      ) : <Empty text="No FAQs yet." />}
      {edit && <RecordForm title={edit === 'new' ? 'Add FAQ' : 'Edit FAQ'} initial={edit === 'new' ? { lang, status: 'Draft' } : edit}
        fields={[{ key: 'question', label: 'Question', required: true, full: true, dir: rtl ? 'rtl' : undefined }, { key: 'answer', label: 'Answer', type: 'textarea', required: true, dir: rtl ? 'rtl' : undefined }, { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'Published'] }]}
        onSave={r => { if (edit === 'new') d.add('faqs', { ...r, id: d.nextId('F') }); else d.update('faqs', r.id, r); d.log(`Saved ${rtl ? 'Urdu' : 'English'} FAQ`); toast('FAQ saved'); }}
        onClose={() => setEdit(null)} />}
      {del && <ConfirmDialog title="Delete FAQ?" message={del.question} confirmLabel="Delete" danger onConfirm={() => { d.remove('faqs', del.id); toast('FAQ deleted'); }} onClose={() => setDel(null)} />}
    </Card>
  );
}

function Legal({ section, title }: { section: 'terms' | 'privacy'; title: string }) {
  const d = usePortal(), toast = useToast();
  const doc = d.content[section];
  const [body, setBody] = useState<string>(doc.body);
  const dirty = body !== doc.body;
  const publish = () => {
    if (!body.trim()) return toast(`${title} cannot be empty`);
    const [maj, min] = String(doc.version).split('.').map(Number);
    d.setSection('content', section, { body, version: `${maj}.${(min || 0) + 1}`, updated: today() });
    d.log(`Published ${title} v${maj}.${(min || 0) + 1}`); toast(`${title} published`);
  };
  return (
    <Card title={title} action={<span className="muted">Version {doc.version} · updated {doc.updated}</span>}>
      <textarea className="input doc-editor" value={body} onChange={e => setBody(e.target.value)} aria-label={title} />
      <div className="form-actions">
        {dirty && <span className="muted">Unsaved changes — publishing creates a new version.</span>}
        <Btn variant="secondary" disabled={!dirty} onClick={() => setBody(doc.body)}>Discard</Btn>
        <Btn disabled={!dirty} onClick={publish}>Publish new version</Btn>
      </div>
    </Card>
  );
}

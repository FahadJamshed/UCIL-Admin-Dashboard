'use client';
import { useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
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

function Contact() {
  const d = usePortal(), toast = useToast();
  const [f, setF] = useState<Row>(d.content.contact);
  const fields: [string, string][] = [['helpline', 'Helpline number (Call UCIL Support button)'], ['hours', 'Support hours']];
  const save = () => {
    if (!String(f.helpline).trim()) return toast('Helpline number is required');
    d.setSection('content', 'contact', f); d.log('Updated support contact details'); toast('Support contact saved');
  };
  return (
    <Card title="Helpline card">
      <p className="card-note">Shown at the top of the app’s Help & Support sheet and on the coil-check “Call UCIL Helpline” button.</p>
      <div className="form-grid">{fields.map(([k, l]) => <Field key={k} label={l}><input className="input" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></Field>)}</div>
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

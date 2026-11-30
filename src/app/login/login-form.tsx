'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Eye, EyeOff, LogIn } from 'lucide-react';
import { DEMO_LOGIN, getSession, login, safeNext } from '@/lib/auth';

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get('next'));
  const loggedOut = params.get('out') === '1';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState(false);

  // Already logged in → skip the form.
  useEffect(() => {
    if (getSession()) router.replace(next);
    else setChecked(true);
  }, [router, next]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) { setError('Enter your email and password.'); return; }
    setBusy(true); setError('');
    window.setTimeout(() => {
      if (login(email, password)) router.replace(next);
      else { setError('Incorrect email or password.'); setBusy(false); }
    }, 400);
  };

  if (!checked) return <div className="login-page" aria-busy="true" />;

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit} noValidate>
        <Image src="/logo.webp" alt="Universal Cables" width={176} height={55} priority />
        <div>
          <h1>Admin log in</h1>
          <p className="muted">Sign in to manage the UCIL Ustaad app.</p>
        </div>
        {loggedOut && !error && <div className="login-note"><CheckCircle2 size={16} />You’ve been logged out.</div>}
        {error && <div className="login-error" role="alert">{error}</div>}
        <label className="field"><span>Email</span>
          <input className="input" type="email" autoComplete="username" autoFocus value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        <label className="field"><span>Password</span>
          <span className="password-wrap">
            <input className="input" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
            <button type="button" className="icon-btn" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(s => !s)}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          </span>
        </label>
        <button type="submit" className="btn primary login-submit" disabled={busy}><LogIn size={15} />{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="login-demo">Demo login: <b>{DEMO_LOGIN.email}</b> / <b>{DEMO_LOGIN.password}</b></p>
      </form>
    </div>
  );
}

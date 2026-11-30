import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="not-found">
      <h1>Page not found</h1>
      <p>This page isn’t part of the UCIL Ustaad admin portal.</p>
      <Link className="btn primary" href="/dashboard">Back to dashboard</Link>
    </div>
  );
}

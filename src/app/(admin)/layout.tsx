import { Suspense } from 'react';
import Shell from '@/components/shell';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Suspense><Shell>{children}</Shell></Suspense>;
}

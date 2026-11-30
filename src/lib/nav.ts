import {
  Bell, Gift, LayoutDashboard, LifeBuoy, Megaphone, Package, QrCode, Settings, Store, Target, Trophy, Users, Wallet,
} from 'lucide-react';

// Single-level sidebar. Each entry opens exactly one page; related features live in tabs on that page.
export const NAV = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Electricians', href: '/electricians', icon: Users },
  { label: 'Coil Verification & QR', href: '/coil-verification', icon: QrCode },
  { label: 'Wallet & Withdrawals', href: '/wallet', icon: Wallet },
  { label: 'Rewards & Ranking', href: '/rewards', icon: Trophy },
  { label: 'Missions', href: '/missions', icon: Target },
  { label: 'Campaigns', href: '/campaigns', icon: Megaphone },
  { label: 'Products', href: '/products', icon: Package },
  { label: 'Dealers / Stores', href: '/dealers', icon: Store },
  { label: 'Referrals', href: '/referrals', icon: Gift },
  { label: 'Notifications', href: '/notifications', icon: Bell },
  { label: 'Support & Content', href: '/support', icon: LifeBuoy },
  { label: 'Settings', href: '/settings', icon: Settings },
] as const;


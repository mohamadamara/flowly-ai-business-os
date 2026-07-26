import {
  LayoutDashboard,
  Users,
  FolderKanban,
  CheckSquare,
  FileText,
  Wallet,
  Settings,
  UserPlus,
  FolderPlus,
  ListPlus,
  Upload,
  FilePlus2,
  MinusCircle,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  labelKey: string
  href: string
  icon: LucideIcon
}

// ── Primary sidebar navigation ──
// Inbox / Bookings / Growth are intentionally NOT listed here
// (their pages still exist, they're just unlinked from the shell).
// "Clients" points at the existing /customers route for now.
export const NAV_ITEMS: NavItem[] = [
  { labelKey: 'nav.dashboard', href: '/dashboard', icon: LayoutDashboard },
  { labelKey: 'nav.clients', href: '/dashboard/customers', icon: Users },
  { labelKey: 'nav.projects', href: '/dashboard/projects', icon: FolderKanban },
  { labelKey: 'nav.tasks', href: '/dashboard/tasks', icon: CheckSquare },
  { labelKey: 'nav.documents', href: '/dashboard/documents', icon: FileText },
  { labelKey: 'nav.finance', href: '/dashboard/finance', icon: Wallet },
  { labelKey: 'nav.settings', href: '/dashboard/settings', icon: Settings },
]

// ── Global "+ New" menu ──
export type NewMenuItem = {
  labelKey: string
  href: string
  icon: LucideIcon
}

export const NEW_MENU_ITEMS: NewMenuItem[] = [
  { labelKey: 'new.client', href: '/dashboard/customers', icon: UserPlus },
  { labelKey: 'new.project', href: '/dashboard/projects', icon: FolderPlus },
  { labelKey: 'new.task', href: '/dashboard/tasks', icon: ListPlus },
  { labelKey: 'new.document', href: '/dashboard/documents', icon: Upload },
  { labelKey: 'new.invoice', href: '/dashboard/finance?tab=invoices', icon: FilePlus2 },
  { labelKey: 'new.expense', href: '/dashboard/finance', icon: MinusCircle },
]

// ── Per-route translation keys for the global top bar ──
export type RouteKeys = { titleKey: string; descKey: string }

const ROUTE_KEYS: Record<string, RouteKeys> = {
  '/dashboard': { titleKey: 'nav.dashboard', descKey: 'desc.dashboard' },
  '/dashboard/customers': { titleKey: 'nav.clients', descKey: 'desc.clients' },
  '/dashboard/projects': { titleKey: 'nav.projects', descKey: 'desc.projects' },
  '/dashboard/tasks': { titleKey: 'nav.tasks', descKey: 'desc.tasks' },
  '/dashboard/documents': { titleKey: 'nav.documents', descKey: 'desc.documents' },
  '/dashboard/finance': { titleKey: 'nav.finance', descKey: 'desc.finance' },
  '/dashboard/settings': { titleKey: 'nav.settings', descKey: 'desc.settings' },
}

export function getRouteKeys(pathname: string): RouteKeys {
  if (ROUTE_KEYS[pathname]) return ROUTE_KEYS[pathname]
  const match = Object.keys(ROUTE_KEYS)
    .filter((key) => key !== '/dashboard' && pathname.startsWith(key))
    .sort((a, b) => b.length - a.length)[0]
  return match ? ROUTE_KEYS[match] : { titleKey: 'nav.dashboard', descKey: 'desc.dashboard' }
}

import {
  LayoutDashboard,
  Users,
  FolderKanban,
  CheckSquare,
  FileText,
  Receipt,
  Settings,
  UserPlus,
  FolderPlus,
  ListPlus,
  Upload,
  FilePlus2,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  label: string
  href: string
  icon: LucideIcon
}

// ── Primary sidebar navigation ──
// Inbox / Bookings / Growth are intentionally NOT listed here
// (their pages still exist, they're just unlinked from the shell).
// "Clients" points at the existing /customers route for now.
export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Clients', href: '/dashboard/customers', icon: Users },
  { label: 'Projects', href: '/dashboard/projects', icon: FolderKanban },
  { label: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
  { label: 'Documents', href: '/dashboard/documents', icon: FileText },
  { label: 'Invoices', href: '/dashboard/invoices', icon: Receipt },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
]

// ── Global "+ New" menu ──
export type NewMenuItem = {
  label: string
  href: string
  icon: LucideIcon
}

export const NEW_MENU_ITEMS: NewMenuItem[] = [
  { label: 'New Client', href: '/dashboard/customers', icon: UserPlus },
  { label: 'New Project', href: '/dashboard/projects', icon: FolderPlus },
  { label: 'New Task', href: '/dashboard/tasks', icon: ListPlus },
  { label: 'Upload Document', href: '/dashboard/documents', icon: Upload },
  { label: 'New Invoice', href: '/dashboard/invoices', icon: FilePlus2 },
]

// ── Per-route metadata for the global top bar ──
export type RouteMeta = { title: string; description: string }

const ROUTE_META: Record<string, RouteMeta> = {
  '/dashboard': { title: 'Dashboard', description: 'Your business at a glance' },
  '/dashboard/customers': { title: 'Clients', description: 'Manage all your client relationships' },
  '/dashboard/projects': { title: 'Projects', description: 'Track everything in motion' },
  '/dashboard/tasks': { title: 'Tasks', description: 'Stay on top of what needs doing' },
  '/dashboard/documents': { title: 'Documents', description: 'Contracts, proposals & files' },
  '/dashboard/invoices': { title: 'Invoices', description: "Track what you're owed" },
  '/dashboard/settings': { title: 'Settings', description: 'Manage your workspace' },
  // Legacy routes (still reachable directly, not in the sidebar)
  '/dashboard/inbox': { title: 'Inbox', description: 'Customer conversations' },
  '/dashboard/bookings': { title: 'Bookings', description: 'Appointments & schedule' },
  '/dashboard/growth': { title: 'Growth', description: 'Re-engagement & outreach' },
}

export function getRouteMeta(pathname: string): RouteMeta {
  if (ROUTE_META[pathname]) return ROUTE_META[pathname]
  // Fall back to the closest matching prefix (handles nested routes)
  const match = Object.keys(ROUTE_META)
    .filter((key) => key !== '/dashboard' && pathname.startsWith(key))
    .sort((a, b) => b.length - a.length)[0]
  return match ? ROUTE_META[match] : { title: 'Flowly', description: '' }
}

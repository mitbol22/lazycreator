import { LayoutDashboard, LibraryBig, PenLine, CalendarDays, Clock } from '@lucide/svelte';
import type { Component } from 'svelte';

export interface NavItem {
  href: string;
  label: string;
  icon: Component;
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/library', label: 'Library', icon: LibraryBig },
  { href: '/composer', label: 'Composer', icon: PenLine },
  { href: '/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/history', label: 'History', icon: Clock },
];

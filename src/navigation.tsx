import { Dumbbell, History, House, type LucideIcon } from "lucide-react";

export interface NavigationItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Paths below `to` that belong elsewhere, so the item stays unlit there. */
  excludes?: string[];
}

export const navigationItems: NavigationItem[] = [
  { label: "Home", to: "/dashboard", icon: House },
  { label: "History", to: "/workouts", icon: History, excludes: ["/workouts/new"] },
  { label: "Exercises", to: "/exercises", icon: Dumbbell },
];

/** True on `path` itself and on any page below it, e.g. /workouts and /workouts/42. */
function isWithin(pathname: string, path: string) {
  return pathname === path || pathname.startsWith(`${path}/`);
}

/** Whether a nav item should show as the current section for this page. */
export function isNavItemActive(item: NavigationItem, pathname: string) {
  if (!isWithin(pathname, item.to)) return false;
  return !(item.excludes ?? []).some((path) => isWithin(pathname, path));
}

import { Dumbbell, History, House, type LucideIcon } from "lucide-react";

export interface NavigationItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Active only on this exact path, not on paths below it. */
  end?: boolean;
}

export const navigationItems: NavigationItem[] = [
  { label: "Home", to: "/dashboard", icon: House },
  { label: "History", to: "/workouts", icon: History, end: true },
  { label: "Exercises", to: "/exercises", icon: Dumbbell },
];

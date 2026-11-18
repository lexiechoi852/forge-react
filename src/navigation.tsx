import { Dumbbell, History, House, type LucideIcon } from "lucide-react";

export interface NavigationItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

export const navigationItems: NavigationItem[] = [
  { label: "Home", to: "/dashboard", icon: House },
  { label: "History", to: "/workouts", icon: History },
  { label: "Exercises", to: "/exercises", icon: Dumbbell },
];

import { LogOut } from "lucide-react";
import { Link, useLocation } from "react-router";
import { authClient } from "../auth";
import { useWorkouts } from "../hooks/useWorkouts";
import { isNavItemActive, navigationItems } from "../navigation";
import { formatCount } from "../utils/format";
import { weeklySummary } from "../utils/workoutStats";

export function Sidebar() {
    // The sidebar stays on screen between pages, so refetch on every page
    // change; a workout logged a moment ago then counts.
    const { pathname } = useLocation();
    const { state } = useWorkouts(pathname);
    const thisWeek =
      state.status === "ready" ? weeklySummary(state.workouts, state.fetchedAt) : null;

    return (
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-stone-200 bg-white p-5 md:flex">
        <nav aria-label="Main navigation" className="mt-10 flex flex-col gap-2">
          {navigationItems.map((item) => {
            const { to, label, icon: Icon } = item;
            const isActive = isNavItemActive(item, pathname);
            return (
              <Link
                key={to}
                to={to}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-12 items-center gap-3 rounded-xl px-4 text-sm font-medium ${
                  isActive
                    ? "bg-lime-400 text-stone-950"
                    : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
        <section className="mt-auto rounded-2xl bg-stone-950 p-4 text-white">
          <h2 className="text-xs font-semibold uppercase text-lime-400 tracking-widest">
            This week
          </h2>
          {thisWeek && (
            <p className="mt-2 text-2xl font-bold">{formatCount(thisWeek.workouts, "workout")}</p>
          )}
          <p className="mt-1 text-sm text-stone-300">Keep showing up.</p>
        </section>
        <button
          type="button"
          onClick={() => void authClient.signOut()}
          className="mt-3 flex h-12 cursor-pointer items-center gap-3 rounded-xl px-4 text-sm font-medium text-stone-600 hover:bg-stone-100"
        >
          <LogOut size={18} aria-hidden="true" />
          Sign out
        </button>
      </aside>
  );
}

import { format, parseISO } from "date-fns";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router";

import { useWorkouts } from "../hooks/useWorkouts";
import { formatCount } from "../utils/format";
import { activityLabels } from "../utils/labels";
import { countSets } from "../utils/workoutStats";

export function HistoryPage() {
  const { state, retry } = useWorkouts();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <header>
        <p className="text-sm text-text-secondary">Your training record</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">History</h1>
      </header>

      {state.status === "loading" && (
        <p aria-busy="true" className="text-sm text-text-secondary">
          Loading workouts…
        </p>
      )}

      {state.status === "error" && (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-4"
        >
          <p className="text-sm text-text-secondary">Your workouts could not be loaded.</p>
          <button
            type="button"
            onClick={retry}
            className="cursor-pointer rounded-xl bg-background-primary px-3 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      )}

      {state.status === "ready" && state.workouts.length === 0 && (
        <div className="rounded-2xl border border-border bg-surface p-6 text-center">
          <p className="font-semibold">No workouts yet</p>
          <p className="mt-1 text-sm text-text-secondary">Workouts you log will show up here.</p>
        </div>
      )}

      {state.status === "ready" && state.workouts.length > 0 && (
        <section aria-labelledby="all-workouts-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 id="all-workouts-heading" className="text-sm font-semibold">
              All workouts
            </h2>
            <p className="text-sm text-text-secondary">
              {formatCount(state.workouts.length, "workout")}
            </p>
          </div>

          {state.workouts.map((workout) => (
            <Link
              key={workout.id}
              to={`/workouts/${workout.id}`}
              className="block rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-stone-300 hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-hover"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold">
                    {format(parseISO(workout.date), "EEE, MMM d, yyyy")}
                  </h3>
                  <p className="mt-1 text-sm text-text-secondary">
                    {activityLabels[workout.activity_type]} •{" "}
                    {formatCount(workout.exercises.length, "exercise")} •{" "}
                    {formatCount(countSets(workout), "set")}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-background-primary text-text-secondary"
                >
                  <ChevronRight size={18} />
                </span>
              </div>
              {workout.notes && (
                <p className="mt-3 border-t border-stone-100 pt-3 text-sm text-text-secondary">
                  {workout.notes}
                </p>
              )}
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}

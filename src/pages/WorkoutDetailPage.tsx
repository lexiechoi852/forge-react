import { format, parseISO } from "date-fns";
import { ChevronLeft } from "lucide-react";
import { Link, useParams } from "react-router";

import type { Workout } from "../api";
import { useWorkout } from "../hooks/useWorkout";
import { formatCount } from "../utils/format";
import { activityLabels, loadLabels } from "../utils/labels";
import { countSets, describeSet } from "../utils/workoutStats";

export function WorkoutDetailPage() {
  const { workoutId = "" } = useParams();
  const { state, retry } = useWorkout(workoutId);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <Link
        to="/workouts"
        className="flex w-fit items-center gap-1 rounded-xl py-1 pr-2 text-sm font-semibold text-text-secondary hover:text-text-primary"
      >
        <ChevronLeft size={18} aria-hidden="true" />
        History
      </Link>

      {state.status === "loading" && (
        <p aria-busy="true" className="text-sm text-text-secondary">
          Loading workout…
        </p>
      )}

      {state.status === "not-found" && (
        <div className="rounded-2xl border border-border bg-surface p-6 text-center">
          <h1 className="font-semibold">Workout not found</h1>
          <p className="mt-1 text-sm text-text-secondary">
            It may have been removed, or the link is wrong.
          </p>
        </div>
      )}

      {state.status === "error" && (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-4"
        >
          <p className="text-sm text-text-secondary">This workout could not be loaded.</p>
          <button
            type="button"
            onClick={retry}
            className="cursor-pointer rounded-xl bg-background-primary px-3 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      )}

      {state.status === "ready" && <WorkoutDetails workout={state.workout} />}
    </div>
  );
}

function WorkoutDetails({ workout }: { workout: Workout }) {
  return (
    <>
      <header>
        <p className="text-sm text-text-secondary">
          {activityLabels[workout.activity_type]} •{" "}
          {formatCount(workout.exercises.length, "exercise")} •{" "}
          {formatCount(countSets(workout), "set")}
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          {format(parseISO(workout.date), "EEE, MMM d, yyyy")}
        </h1>
      </header>

      {workout.notes && (
        <p className="rounded-2xl border border-border bg-surface p-4 text-sm text-text-secondary">
          {workout.notes}
        </p>
      )}

      {workout.exercises.map((entry) => (
        <section
          key={entry.id}
          aria-label={entry.exercise.name}
          className="rounded-2xl border border-border bg-surface p-4"
        >
          <h2 className="font-semibold">{entry.exercise.name}</h2>
          {entry.load_type && (
            <p className="text-sm text-text-secondary">{loadLabels[entry.load_type]}</p>
          )}
          <ol className="mt-3 flex flex-col divide-y divide-stone-100">
            {entry.sets.map((set) => (
              <li key={set.id} className="flex justify-between py-2 text-sm">
                <span className="text-text-secondary">Set {set.position}</span>
                <span className="font-medium">{describeSet(set, entry.load_type)}</span>
              </li>
            ))}
          </ol>
          {entry.notes && <p className="mt-2 text-sm text-text-secondary">{entry.notes}</p>}
        </section>
      ))}
    </>
  );
}

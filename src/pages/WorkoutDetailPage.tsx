import { format, parseISO } from "date-fns";
import { ChevronLeft, Pencil } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { ApiError, apiDelete, type Workout } from "../api";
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
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-text-secondary">
            {activityLabels[workout.activity_type]} •{" "}
            {formatCount(workout.exercises.length, "exercise")} •{" "}
            {formatCount(countSets(workout), "set")}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            {format(parseISO(workout.date), "EEE, MMM d, yyyy")}
          </h1>
        </div>
        <Link
          to={`/workouts/${encodeURIComponent(workout.id)}/edit`}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-background-primary px-3 py-2 text-sm font-semibold"
        >
          <Pencil size={16} aria-hidden="true" />
          Edit
        </Link>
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

      <DeleteWorkout workoutId={workout.id} />
    </>
  );
}

function DeleteWorkout({ workoutId }: { workoutId: string }) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Put focus on the safe choice when the question appears.
  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  async function confirmDelete() {
    setDeleting(true);
    setError("");
    try {
      await apiDelete(`/workouts/${encodeURIComponent(workoutId)}`);
    } catch (caught) {
      // 404: already gone (say, deleted in another tab), which is what was wanted.
      if (!(caught instanceof ApiError && caught.status === 404)) {
        setError(
          (caught instanceof ApiError && caught.detail) || "The workout could not be deleted.",
        );
        setDeleting(false);
        return;
      }
    }
    // Replace, so Back does not return to a workout that no longer exists.
    void navigate("/workouts", { replace: true });
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="w-fit cursor-pointer rounded-xl px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
      >
        Delete workout
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-labelledby="delete-workout-question"
      className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4"
    >
      <p id="delete-workout-question" className="text-sm font-semibold text-red-900">
        Delete this workout? Its exercises and sets are deleted too. This can't be undone.
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-800">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => void confirmDelete()}
          disabled={deleting}
          className="cursor-pointer rounded-xl bg-red-700 px-3 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-default disabled:opacity-60"
        >
          {deleting ? "Deleting…" : "Delete"}
        </button>
        <button
          ref={cancelRef}
          type="button"
          onClick={() => {
            setConfirming(false);
            setError("");
          }}
          disabled={deleting}
          className="cursor-pointer rounded-xl bg-white px-3 py-2 text-sm font-semibold text-text-primary"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

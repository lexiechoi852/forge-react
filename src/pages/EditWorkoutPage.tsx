import { ChevronLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";

import { apiPut, type ExerciseFamily, type Workout } from "../api";
import { useExerciseFamilies } from "../hooks/useExerciseFamilies";
import { useWorkout } from "../hooks/useWorkout";
import { fromWorkout } from "../utils/workoutForm";
import { WorkoutForm } from "./WorkoutPage";

export function EditWorkoutPage() {
  const { workoutId = "" } = useParams();
  const catalog = useExerciseFamilies();
  const saved = useWorkout(workoutId);
  // The id comes from the address bar, so encode it before it goes into a path.
  const workoutPath = `/workouts/${encodeURIComponent(workoutId)}`;

  const statuses = [catalog.state.status, saved.state.status];

  function retry() {
    if (catalog.state.status === "error") catalog.retry();
    if (saved.state.status === "error") saved.retry();
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <Link
        to={workoutPath}
        className="flex w-fit items-center gap-1 rounded-xl py-1 pr-2 text-sm font-semibold text-text-secondary hover:text-text-primary"
      >
        <ChevronLeft size={18} aria-hidden="true" />
        Workout
      </Link>

      <header>
        <h1 className="text-3xl font-bold tracking-tight">Edit workout</h1>
      </header>

      {saved.state.status === "not-found" ? (
        <div className="rounded-2xl border border-border bg-surface p-6 text-center">
          <h2 className="font-semibold">Workout not found</h2>
          <p className="mt-1 text-sm text-text-secondary">
            It may have been removed, or the link is wrong.
          </p>
        </div>
      ) : statuses.includes("error") ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-4"
        >
          <p className="text-sm text-text-secondary">
            The workout could not be loaded, so the form can't be shown.
          </p>
          <button
            type="button"
            onClick={retry}
            className="cursor-pointer rounded-xl bg-background-primary px-3 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      ) : catalog.state.status === "ready" && saved.state.status === "ready" ? (
        <EditForm
          workout={saved.state.workout}
          families={catalog.state.families}
          workoutPath={workoutPath}
        />
      ) : (
        <p aria-busy="true" className="text-sm text-text-secondary">
          Loading workout…
        </p>
      )}
    </div>
  );
}

type EditFormProps = { workout: Workout; families: ExerciseFamily[]; workoutPath: string };

function EditForm({ workout, families, workoutPath }: EditFormProps) {
  const navigate = useNavigate();

  return (
    <WorkoutForm
      families={families}
      initialDraft={() => fromWorkout(workout, families)}
      excludeWorkoutId={workout.id}
      submitLabel="Save changes"
      cancelTo={workoutPath}
      onSave={async (body) => {
        await apiPut(workoutPath, body);
        // Replace, so Back does not reopen the form that was just saved.
        void navigate(workoutPath, { replace: true });
      }}
    />
  );
}

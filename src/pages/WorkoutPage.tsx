import { useMemo, useState, type SubmitEvent } from "react";
import { format } from "date-fns";
import { Plus, X } from "lucide-react";
import { Link, useNavigate } from "react-router";

import {
  ApiError,
  apiPost,
  type ActivityType,
  type ExerciseFamily,
  type Variation,
  type WorkoutCreate,
} from "../api";
import { useExerciseFamilies } from "../hooks/useExerciseFamilies";
import { useWorkouts } from "../hooks/useWorkouts";
import { activityLabels, loadLabels } from "../utils/labels";
import {
  describeLastPerformance,
  findLastPerformance,
  type LastPerformance,
} from "../utils/lastPerformance";
import {
  chooseVariation,
  newExercise,
  newSet,
  toWorkoutCreate,
  validateWorkout,
  weightLabel,
  type ExerciseDraft,
  type SetDraft,
  type WorkoutDraft,
} from "../utils/workoutForm";

const fieldClass = "w-full rounded-xl border border-border bg-surface px-3 py-2.5 font-normal";

export function WorkoutPage() {
  const { state, retry } = useExerciseFamilies();
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Log workout</h1>
      </header>

      {state.status === "loading" && (
        <p aria-busy="true" className="text-sm text-text-secondary">
          Loading exercises…
        </p>
      )}

      {state.status === "error" && (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-4"
        >
          <p className="text-sm text-text-secondary">
            The exercises could not be loaded, so the form can't be shown.
          </p>
          <button
            type="button"
            onClick={retry}
            className="cursor-pointer rounded-xl bg-background-primary px-3 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      )}

      {state.status === "ready" && (
        <WorkoutForm
          families={state.families}
          initialDraft={blankWorkout}
          submitLabel="Save workout"
          cancelTo="/dashboard"
          onSave={async (body) => {
            await apiPost("/workouts", body);
            void navigate("/workouts");
          }}
        />
      )}
    </div>
  );
}

function blankWorkout(): WorkoutDraft {
  return {
    date: format(new Date(), "yyyy-MM-dd"),
    activityType: "strength_training",
    notes: "",
    exercises: [newExercise()],
  };
}

type WorkoutFormProps = {
  families: ExerciseFamily[];
  /** Called once, when the form first renders. */
  initialDraft: () => WorkoutDraft;
  submitLabel: string;
  cancelTo: string;
  /** Sends the workout; the form shows the error if it throws. */
  onSave: (body: WorkoutCreate) => Promise<void>;
  /** When editing: the workout itself, so it is not shown as its own "last time". */
  excludeWorkoutId?: string;
};

export function WorkoutForm({
  families,
  initialDraft,
  submitLabel,
  cancelTo,
  onSave,
  excludeWorkoutId,
}: WorkoutFormProps) {
  // Your history, for each exercise's "last time". The form works without it.
  const { state: history } = useWorkouts();
  const variations = useMemo(
    () => new Map(families.flatMap((family) => family.variations).map((v) => [v.id, v])),
    [families],
  );
  const [workout, setWorkout] = useState<WorkoutDraft>(initialDraft);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  /** undefined while history is unavailable (the line is hidden); null if never done. */
  function lastTimeFor(variation: Variation | undefined): LastPerformance | null | undefined {
    if (!variation || history.status !== "ready") return undefined;
    return findLastPerformance(history.workouts, variation.id, {
      // A cleared date field should not hide every earlier workout.
      onOrBefore: workout.date || "9999-12-31",
      excludeWorkoutId,
    });
  }

  function update(change: Partial<WorkoutDraft>) {
    setWorkout((current) => ({ ...current, ...change }));
    setError("");
  }

  function updateExercise(key: string, change: (exercise: ExerciseDraft) => ExerciseDraft) {
    setWorkout((current) => ({
      ...current,
      exercises: current.exercises.map((exercise) =>
        exercise.key === key ? change(exercise) : exercise,
      ),
    }));
    setError("");
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateWorkout(workout, variations);
    if (problem) {
      setError(problem);
      return;
    }

    setSaving(true);
    try {
      await onSave(toWorkoutCreate(workout, variations));
    } catch (caught) {
      setError(
        caught instanceof ApiError && caught.detail
          ? caught.detail
          : "The workout could not be saved. Try again.",
      );
      setSaving(false);
    }
  }

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Date
          <input
            type="date"
            value={workout.date}
            onChange={(event) => update({ date: event.target.value })}
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Activity
          <select
            value={workout.activityType}
            onChange={(event) => update({ activityType: event.target.value as ActivityType })}
            className={fieldClass}
          >
            {Object.entries(activityLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {workout.exercises.map((exercise, index) => (
        <ExerciseFields
          key={exercise.key}
          exercise={exercise}
          number={index + 1}
          families={families}
          variation={variations.get(exercise.variationId)}
          lastTime={lastTimeFor(variations.get(exercise.variationId))}
          canRemove={workout.exercises.length > 1}
          onChange={(change) => updateExercise(exercise.key, change)}
          onRemove={() =>
            update({ exercises: workout.exercises.filter((e) => e.key !== exercise.key) })
          }
        />
      ))}

      <button
        type="button"
        onClick={() => update({ exercises: [...workout.exercises, newExercise()] })}
        className="inline-flex cursor-pointer items-center gap-2 self-start rounded-xl bg-background-primary px-3 py-2 text-sm font-semibold"
      >
        <Plus size={16} aria-hidden="true" />
        Add exercise
      </button>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        Notes (optional)
        <textarea
          rows={3}
          value={workout.notes}
          onChange={(event) => update({ notes: event.target.value })}
          className={fieldClass}
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-xl bg-lime-400 px-4 py-2.5 text-sm font-semibold hover:bg-lime-300 disabled:cursor-wait disabled:opacity-60"
        >
          {saving ? "Saving…" : submitLabel}
        </button>
        <Link to={cancelTo} className="text-sm font-semibold text-text-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}

type ExerciseFieldsProps = {
  exercise: ExerciseDraft;
  number: number;
  families: ExerciseFamily[];
  variation: Variation | undefined;
  lastTime: LastPerformance | null | undefined;
  canRemove: boolean;
  onChange: (change: (exercise: ExerciseDraft) => ExerciseDraft) => void;
  onRemove: () => void;
};

function ExerciseFields({
  exercise,
  number,
  families,
  variation,
  lastTime,
  canRemove,
  onChange,
  onRemove,
}: ExerciseFieldsProps) {
  const family = families.find((f) => f.id === exercise.familyId);
  const timed = variation?.tracking_type === "duration";
  const headingId = `exercise-${exercise.key}`;

  function updateSet(key: string, change: Partial<SetDraft>) {
    onChange((current) => ({
      ...current,
      sets: current.sets.map((set) => (set.key === key ? { ...set, ...change } : set)),
    }));
  }

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-4"
    >
      <div className="flex items-center justify-between">
        <h2 id={headingId} className="text-sm font-semibold">
          Exercise {number}
          {variation && (
            <span className="font-normal text-text-secondary"> · {variation.name}</span>
          )}
        </h2>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-sm text-text-secondary hover:bg-background-primary"
          >
            <X size={16} aria-hidden="true" />
            Remove<span className="sr-only"> exercise {number}</span>
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Family
          <select
            value={exercise.familyId}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                familyId: event.target.value,
                variationId: "",
                loadType: "",
              }))
            }
            className={fieldClass}
          >
            <option value="" disabled>
              Choose a family
            </option>
            {families.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Variation
          <select
            value={exercise.variationId}
            disabled={!family}
            onChange={(event) => {
              const chosen = family?.variations.find((v) => v.id === event.target.value);
              if (chosen) onChange((current) => chooseVariation(current, chosen));
            }}
            className={fieldClass}
          >
            <option value="" disabled>
              {family ? "Choose a variation" : "Choose a family first"}
            </option>
            {family?.variations.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Equipment
          <select
            value={exercise.loadType}
            disabled={!variation}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                loadType: event.target.value as ExerciseDraft["loadType"],
              }))
            }
            className={fieldClass}
          >
            {!variation && (
              <option value="" disabled>
                Choose a variation first
              </option>
            )}
            {/* Older entries have no equipment; keep it that way until the user picks one. */}
            {variation && exercise.loadType === "" && <option value="">Not recorded</option>}
            {variation?.load_types.map((load) => (
              <option key={load} value={load}>
                {loadLabels[load]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {variation && lastTime !== undefined && (
        <LastTimeLine lastTime={lastTime} variation={variation} />
      )}

      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-semibold">Sets</legend>
        <div className="flex flex-col gap-2">
          {exercise.sets.map((set, index) => (
            <div
              key={set.key}
              className="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2"
            >
              <span className="pb-3 text-sm text-text-secondary">{index + 1}.</span>
              <label className="flex flex-col gap-1 text-sm">
                {timed ? "Time (s)" : "Reps"}
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  value={timed ? set.duration : set.reps}
                  onChange={(event) =>
                    updateSet(
                      set.key,
                      timed ? { duration: event.target.value } : { reps: event.target.value },
                    )
                  }
                  className={fieldClass}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                {weightLabel(exercise.loadType)}
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={set.weight}
                  onChange={(event) => updateSet(set.key, { weight: event.target.value })}
                  className={fieldClass}
                />
              </label>
              <button
                type="button"
                disabled={exercise.sets.length === 1}
                aria-label={`Remove set ${index + 1}`}
                onClick={() =>
                  onChange((current) => ({
                    ...current,
                    sets: current.sets.filter((s) => s.key !== set.key),
                  }))
                }
                className="grid size-10 cursor-pointer place-items-center rounded-xl text-text-secondary hover:bg-background-primary disabled:invisible"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            onChange((current) => ({
              ...current,
              sets: [...current.sets, newSet(current.sets.at(-1))],
            }))
          }
          className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-background-primary px-3 py-2 text-sm font-semibold"
        >
          <Plus size={16} aria-hidden="true" />
          Add set
        </button>
      </fieldset>
    </section>
  );
}

function LastTimeLine({
  lastTime,
  variation,
}: {
  lastTime: LastPerformance | null;
  variation: Variation;
}) {
  if (!lastTime) {
    return <p className="text-sm text-text-secondary">First time logging this exercise.</p>;
  }
  const text = describeLastPerformance(lastTime, variation.tracking_type);
  return (
    <p className="text-sm text-text-secondary">
      <span className="font-semibold text-text-primary">Last time</span> · {text.date}
      {text.equipment && ` · ${text.equipment}`} · {text.sets}
    </p>
  );
}

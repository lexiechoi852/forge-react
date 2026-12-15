import { useEffect, useState, type SubmitEvent } from "react";

import { apiFetch, apiPost, type Exercise, type TrackingType } from "../api";
import { formatCount } from "../utils/format";
import { readField } from "../utils/form";

const trackingLabels: Record<TrackingType, string> = {
  reps: "Reps",
  duration: "Duration",
};

const fieldClass = "w-full rounded-xl border border-border bg-surface px-3 py-2.5 font-normal";

type ExercisesState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; exercises: Exercise[] };

function byName(a: Exercise, b: Exercise) {
  return a.name.localeCompare(b.name);
}

export function ExercisesPage() {
  const [state, setState] = useState<ExercisesState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;
    apiFetch<Exercise[]>("/exercises").then(
      (exercises) => {
        if (!ignore) setState({ status: "ready", exercises });
      },
      () => {
        if (!ignore) setState({ status: "error" });
      },
    );
    return () => {
      ignore = true;
    };
  }, [attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt(attempt + 1);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = readField(form, "name").trim();
    const description = readField(form, "description").trim();
    if (!name) {
      setFormError("Enter a name for the exercise.");
      return;
    }

    setFormError("");
    setSubmitting(true);
    try {
      const created = await apiPost<Exercise>("/exercises", {
        name,
        description: description || null,
        tracking_type: readField(form, "tracking_type"),
      });
      formElement.reset();
      setState((current) =>
        current.status === "ready"
          ? { status: "ready", exercises: [...current.exercises, created].sort(byName) }
          : current,
      );
    } catch {
      setFormError("The exercise could not be saved. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <header>
        <p className="text-sm text-text-secondary">Your movement library</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Exercises</h1>
      </header>

      <section
        aria-labelledby="add-exercise-heading"
        className="rounded-2xl border border-border bg-surface p-4"
      >
        <h2 id="add-exercise-heading" className="text-sm font-semibold">
          Add exercise
        </h2>
        <form onSubmit={(event) => void handleSubmit(event)} className="mt-3 flex flex-col gap-3">
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Name
            <input name="name" required maxLength={100} className={fieldClass} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Tracked by
            <select name="tracking_type" defaultValue="reps" className={fieldClass}>
              <option value="reps">Reps</option>
              <option value="duration">Duration</option>
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Description <span className="font-normal text-text-secondary">(optional)</span>
            <input name="description" className={fieldClass} />
          </label>
          {formError && (
            <p role="alert" className="text-sm text-red-700">
              {formError}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="cursor-pointer self-start rounded-xl bg-lime-400 px-4 py-2.5 text-sm font-semibold hover:bg-lime-300 disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? "Adding…" : "Add exercise"}
          </button>
        </form>
      </section>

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
          <p className="text-sm text-text-secondary">Your exercises could not be loaded.</p>
          <button
            type="button"
            onClick={retry}
            className="cursor-pointer rounded-xl bg-background-primary px-3 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      )}

      {state.status === "ready" && state.exercises.length === 0 && (
        <div className="rounded-2xl border border-border bg-surface p-6 text-center">
          <p className="font-semibold">No exercises yet</p>
          <p className="mt-1 text-sm text-text-secondary">Add your first exercise above.</p>
        </div>
      )}

      {state.status === "ready" && state.exercises.length > 0 && (
        <section aria-labelledby="your-exercises-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 id="your-exercises-heading" className="text-sm font-semibold">
              Your exercises
            </h2>
            <p className="text-sm text-text-secondary">
              {formatCount(state.exercises.length, "exercise")}
            </p>
          </div>
          <ul className="flex flex-col gap-3">
            {state.exercises.map((exercise) => (
              <li key={exercise.id} className="rounded-2xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold">{exercise.name}</h3>
                  <span className="shrink-0 rounded-full bg-background-primary px-2.5 py-1 text-xs font-semibold text-text-secondary">
                    {trackingLabels[exercise.tracking_type]}
                  </span>
                </div>
                {exercise.description && (
                  <p className="mt-1 text-sm text-text-secondary">{exercise.description}</p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";

import { apiFetch, type ExerciseFamily, type Variation } from "../api";
import { BodyMap } from "../components/BodyMap";
import { formatCount } from "../utils/format";
import { listMuscles, loadLabels, trackingLabels } from "../utils/labels";

type FamiliesState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; families: ExerciseFamily[] };

export function ExercisesPage() {
  const [state, setState] = useState<FamiliesState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    apiFetch<ExerciseFamily[]>("/exercise-families").then(
      (families) => {
        if (!ignore) setState({ status: "ready", families });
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

  const variationCount =
    state.status === "ready"
      ? state.families.reduce((total, family) => total + family.variations.length, 0)
      : 0;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <header>
        <p className="text-sm text-text-secondary">Your movement library</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Exercises</h1>
        {state.status === "ready" && (
          <p className="mt-1 text-sm text-text-secondary">
            {formatCount(state.families.length, "family", "families")} ·{" "}
            {formatCount(variationCount, "variation")}
          </p>
        )}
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
          <p className="text-sm text-text-secondary">The exercises could not be loaded.</p>
          <button
            type="button"
            onClick={retry}
            className="cursor-pointer rounded-xl bg-background-primary px-3 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      )}

      {state.status === "ready" && state.families.length === 0 && (
        <div className="rounded-2xl border border-border bg-surface p-6 text-center">
          <p className="font-semibold">No exercises available</p>
          <p className="mt-1 text-sm text-text-secondary">The exercise catalog is empty.</p>
        </div>
      )}

      {state.status === "ready" && state.families.length > 0 && (
        <ul className="flex flex-col gap-4">
          {state.families.map((family) => (
            <li key={family.id}>
              <FamilyCard family={family} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FamilyCard({ family }: { family: ExerciseFamily }) {
  const [selectedId, setSelectedId] = useState(family.variations[0]?.id);
  const selected = family.variations.find((variation) => variation.id === selectedId);
  const headingId = `family-${family.id}`;

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-border bg-surface p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id={headingId} className="text-lg font-semibold">
          {family.name}
        </h2>
        <span className="shrink-0 text-xs text-text-secondary">
          {formatCount(family.variations.length, "variation")}
        </span>
      </div>
      {family.description && (
        <p className="mt-0.5 text-sm text-text-secondary">{family.description}</p>
      )}

      <div
        role="group"
        aria-label={`${family.name} variations`}
        className="mt-3 flex flex-wrap gap-2"
      >
        {family.variations.map((variation) => {
          const isSelected = variation.id === selectedId;
          return (
            <button
              key={variation.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedId(variation.id)}
              className={
                isSelected
                  ? "cursor-pointer rounded-full bg-background-secondary px-3 py-1.5 text-sm font-semibold text-white"
                  : "cursor-pointer rounded-full border border-border px-3 py-1.5 text-sm hover:bg-background-primary"
              }
            >
              {variation.name}
              {variation.is_custom && <span className="sr-only"> (yours)</span>}
            </button>
          );
        })}
      </div>

      {selected && <VariationDetails variation={selected} />}
    </section>
  );
}

function VariationDetails({ variation }: { variation: Variation }) {
  return (
    <div
      aria-live="polite"
      className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-[minmax(0,1fr)_14rem]"
    >
      <dl className="flex flex-col gap-3 text-sm">
        <div>
          <dt className="text-text-secondary">Tracked by</dt>
          <dd className="font-semibold">{trackingLabels[variation.tracking_type]}</dd>
        </div>
        <div>
          <dt className="text-text-secondary">Equipment</dt>
          <dd className="mt-1 flex flex-wrap gap-1.5">
            {variation.load_types.map((load) => (
              <span
                key={load}
                className="rounded-lg bg-background-primary px-2 py-0.5 text-xs font-semibold"
              >
                {loadLabels[load]}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 text-text-secondary">
            <span aria-hidden="true" className="size-2.5 rounded-sm bg-lime-500" />
            Primary muscles
          </dt>
          <dd className="font-semibold">{listMuscles(variation.primary_muscles) || "None"}</dd>
        </div>
        {variation.secondary_muscles.length > 0 && (
          <div>
            <dt className="flex items-center gap-2 text-text-secondary">
              <span aria-hidden="true" className="size-2.5 rounded-sm bg-lime-200" />
              Secondary muscles
            </dt>
            <dd>{listMuscles(variation.secondary_muscles)}</dd>
          </div>
        )}
        {variation.description && (
          <div>
            <dt className="text-text-secondary">About</dt>
            <dd>{variation.description}</dd>
          </div>
        )}
      </dl>
      <BodyMap
        primary={variation.primary_muscles}
        secondary={variation.secondary_muscles}
        className="mx-auto w-full max-w-56"
      />
    </div>
  );
}

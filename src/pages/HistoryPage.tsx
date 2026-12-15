import { ChevronRight } from "lucide-react";

const workouts = [
  {
    date: "Mon, Feb 24, 2025",
    exercises: 3,
    sets: 8,
    notes: "Felt strong today. Added weight to bench.",
  },
  {
    date: "Fri, Feb 21, 2025",
    exercises: 2,
    sets: 5,
    notes: "Quick lower body session before work.",
  },
  {
    date: "Tue, Feb 18, 2025",
    exercises: 2,
    sets: 5,
  },
];

export function HistoryPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <header>
        <p className="text-sm text-text-secondary">Your training record</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">History</h1>
      </header>

      <section aria-labelledby="this-month-heading" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 id="this-month-heading" className="text-sm font-semibold">
            This month
          </h2>
          <p className="text-sm text-text-secondary">3 workouts</p>
        </div>

        {workouts.map((workout) => (
          <article key={workout.date} className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold">{workout.date}</h3>
                <p className="mt-1 text-sm text-text-secondary">
                  {workout.exercises} exercises • {workout.sets} sets
                </p>
              </div>
              <button
                type="button"
                aria-label="Open workout"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-background-primary text-text-secondary"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
            {workout.notes && (
              <p className="mt-3 border-t border-stone-100 pt-3 text-sm text-text-secondary">
                {workout.notes}
              </p>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}


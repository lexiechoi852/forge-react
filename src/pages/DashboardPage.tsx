import { format, parseISO } from "date-fns";
import Avatar from "boring-avatars";
import { useState } from "react";
import { Link } from "react-router";
import { ChevronRight, Dot, Plus } from "lucide-react";

import type { Workout } from "../api";
import { authClient } from "../auth";
import { useWorkouts } from "../hooks/useWorkouts";
import { firstName, formatCount } from "../utils/format";
import { getGreeting } from "../utils/greetings";
import { activityLabels } from "../utils/labels";
import { countSets, weeklySummary } from "../utils/workoutStats";

const RECENT_LIMIT = 3;

export function DashboardPage() {
  const { data } = authClient.useSession();
  const { state, retry } = useWorkouts();
  // Read the clock once when the page opens, not on every render.
  const [now] = useState(() => new Date());

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-end">
        <div className="flex flex-col gap-2 min-w-0 flex-1">
          <p className="text-text-secondary">{format(now, "EEE, MMM d, yyyy")}</p>
          <p className="text-text-primary text-2xl sm:text-3xl font-bold">
            {getGreeting(now)}, {firstName(data?.user?.name)}
          </p>
        </div>
        <div className="size-11 shrink-0 overflow-hidden rounded-full">
          <Avatar
            size={44}
            name={data?.user?.id ?? ""}
            colors={["#f1d989", "#3e3932", "#0fbab7", "#000c0c", "#e2e3a9"]}
            variant="beam"
          />
        </div>
      </header>

      <section className="bg-background-secondary p-4 rounded-3xl flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <span
            className="inline-block size-2 shrink-0 rounded-full
                      bg-lime-400
                      shadow-[0_0_8px_rgba(163,230,53,0.5)]
                      animate-pulse"
            aria-hidden="true"
          />
          <p className="text-brand-text text-xs font-bold tracking-widest">READY WHEN YOU ARE</p>
        </div>
        <h1 className="my-2 text-white text-2xl sm:text-3xl font-bold">Make today's work count.</h1>
        <p className="text-text-mute text-sm">
          Log your sets as you go. No routines, no distractions.
        </p>
        <Link
          to="/workouts/new"
          className="w-40 flex items-center justify-center gap-2
            rounded-xl bg-lime-400 px-4 py-3
            font-medium text-black
            transition-colors hover:bg-lime-300
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-lime-400"
        >
          <Plus size={20} aria-hidden="true" />
          <span className="text-sm text-text-primary">Log workout</span>
        </Link>
      </section>

      {state.status === "loading" && (
        <p aria-busy="true" className="mx-2 text-sm text-text-secondary">
          Loading your workouts…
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

      {state.status === "ready" && (
        <>
          <WeeklyActivity workouts={state.workouts} today={state.fetchedAt} />
          <RecentWorkouts workouts={state.workouts.slice(0, RECENT_LIMIT)} />
        </>
      )}
    </div>
  );
}

function WeeklyActivity({ workouts, today }: { workouts: Workout[]; today: Date }) {
  const summary = weeklySummary(workouts, today);

  return (
    <section className="bg-white p-4 rounded-3xl flex items-end gap-2 border border-border">
      <div className="flex flex-col gap-2 flex-1">
        <p className="text-text-mute text-xs font-bold tracking-widest">WEEKLY ACTIVITY</p>
        <p className="text-text-primary text-xl font-bold">
          {formatCount(summary.workouts, "workout")}
        </p>
        <p className="text-text-secondary text-sm">
          {formatCount(summary.exercises, "exercise")} logged
        </p>
      </div>
    </section>
  );
}

function RecentWorkouts({ workouts }: { workouts: Workout[] }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between mb-2 mx-2">
        <h2 className="text-text-primary text-lg font-bold">Recent workouts</h2>
        <Link
          to="/workouts"
          className="p-2 rounded-xl text-text-secondary text-sm font-semibold hover:text-text-primary hover:bg-background-primary"
        >
          View All
        </Link>
      </div>

      {workouts.length === 0 && (
        <div className="rounded-2xl border border-border bg-surface p-6 text-center">
          <p className="font-semibold">No workouts yet</p>
          <p className="mt-1 text-sm text-text-secondary">
            <Link to="/workouts/new" className="font-semibold text-text-primary underline">
              Log your first workout
            </Link>{" "}
            and it will show up here.
          </p>
        </div>
      )}

      {workouts.map((workout) => (
        <Link
          key={workout.id}
          to={`/workouts/${workout.id}`}
          className="group block rounded-2xl border border-border
            bg-surface p-4
            transition-colors duration-200
            hover:bg-surface-subtle
            hover:border-stone-300
            hover:shadow-sm
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-brand-hover"
        >
          <div className="flex justify-between mb-1">
            <div className="flex flex-col">
              <p className="text-text-primary font-semibold">
                {format(parseISO(workout.date), "EEE, MMM d, yyyy")}
              </p>
              <div className="flex flex-wrap items-center text-text-secondary text-sm">
                <p>{activityLabels[workout.activity_type]}</p>
                <Dot aria-hidden="true" />
                <p>{formatCount(workout.exercises.length, "exercise")}</p>
                <Dot aria-hidden="true" />
                <p>{formatCount(countSets(workout), "set")}</p>
              </div>
            </div>
            <div
              className="group grid size-8 shrink-0 place-items-center rounded-full bg-background-primary transition-colors duration-200
                group-hover:bg-lime-300
                group-focus-visible:outline-2
                group-focus-visible:outline-offset-2
                group-focus-visible:outline-lime-400"
            >
              <ChevronRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-200
                  group-hover:translate-x-0.5
                group-hover:text-text-primary"
              />
            </div>
          </div>
          {workout.notes && <p className="text-text-secondary text-sm">{workout.notes}</p>}
        </Link>
      ))}
    </section>
  );
}

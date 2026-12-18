import { format, parseISO } from "date-fns";

import type { LoadType, TrackingType, Workout, WorkoutSet } from "../api";
import { loadLabels } from "./labels";

/** What you did for one exercise in an earlier workout. */
export type LastPerformance = {
  workoutId: string;
  /** yyyy-MM-dd, as the API sends it. */
  date: string;
  loadType: LoadType | null;
  sets: WorkoutSet[];
};

type Options = {
  /** The form's date (yyyy-MM-dd): later workouts are not "last time". */
  onOrBefore: string;
  /** The workout being edited, which must not count as its own last time. */
  excludeWorkoutId?: string;
};

/** The most recent earlier workout that included this exercise, or null if there is none. */
export function findLastPerformance(
  workouts: Workout[],
  exerciseId: string,
  { onOrBefore, excludeWorkoutId }: Options,
): LastPerformance | null {
  let found: LastPerformance | null = null;
  for (const workout of workouts) {
    // yyyy-MM-dd strings sort the same way as the dates they name.
    if (workout.id === excludeWorkoutId || workout.date > onOrBefore) continue;
    if (found && workout.date <= found.date) continue;
    const entry = workout.exercises.find((e) => e.exercise.id === exerciseId);
    if (!entry) continue;
    found = {
      workoutId: workout.id,
      date: workout.date,
      loadType: entry.load_type,
      sets: [...entry.sets].sort((a, b) => a.position - b.position),
    };
  }
  return found;
}

export type LastPerformanceText = {
  /** For example "Mon, Dec 14". */
  date: string;
  /** The equipment's label, or null when none was recorded. */
  equipment: string | null;
  /** For example "60 kg × 5, 62.5 kg × 3". */
  sets: string;
};

export function describeLastPerformance(
  last: LastPerformance,
  trackingType: TrackingType,
): LastPerformanceText {
  return {
    date: format(parseISO(last.date), "EEE, MMM d"),
    equipment: last.loadType ? loadLabels[last.loadType] : null,
    sets: last.sets.map((s) => describeSet(s, trackingType, last.loadType)).join(", "),
  };
}

function describeSet(set: WorkoutSet, trackingType: TrackingType, loadType: LoadType | null) {
  const amount = trackingType === "duration" ? `${set.duration ?? "?"} s` : `${set.reps ?? "?"}`;
  // The API may send decimals as text such as "60.00"; Number() also trims the zeros.
  const weight = set.weight_kg === null ? 0 : Number(set.weight_kg);
  if (!weight) return trackingType === "duration" ? amount : `${amount} reps`;
  const prefix = loadType === "bodyweight" ? "+" : "";
  return `${prefix}${weight} kg × ${amount}`;
}

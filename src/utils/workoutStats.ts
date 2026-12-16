import { isSameWeek, parseISO } from "date-fns";

import type { LoadType, Workout, WorkoutSet } from "../api";
import { formatCount } from "./format";

/**
 * The workouts in the same Monday-to-Sunday week as `today`.
 *
 * Workout dates are "YYYY-MM-DD" days. parseISO reads them as local midnight;
 * `new Date("YYYY-MM-DD")` would read them as UTC and can shift the day.
 */
export function workoutsThisWeek(workouts: Workout[], today: Date) {
  return workouts.filter((workout) =>
    isSameWeek(parseISO(workout.date), today, { weekStartsOn: 1 }),
  );
}

/** Every set in a workout, across all of its exercises. */
export function countSets(workout: Workout) {
  return workout.exercises.reduce((total, entry) => total + entry.sets.length, 0);
}

/** How many workouts, and exercises within them, were logged this week. */
export function weeklySummary(workouts: Workout[], today: Date) {
  const thisWeek = workoutsThisWeek(workouts, today);
  return {
    workouts: thisWeek.length,
    exercises: thisWeek.reduce((total, workout) => total + workout.exercises.length, 0),
  };
}

/**
 * One set as a short line: "5 reps · 60 kg", "45 s", or "8 reps · +10 kg".
 * With bodyweight, the weight is load added on top of the body, hence the "+".
 */
export function describeSet(set: WorkoutSet, loadType: LoadType | null) {
  const amount = set.reps !== null ? formatCount(set.reps, "rep") : `${set.duration} s`;
  if (!set.weight_kg) return amount;
  const plus = loadType === "bodyweight" ? "+" : "";
  return `${amount} · ${plus}${set.weight_kg} kg`;
}

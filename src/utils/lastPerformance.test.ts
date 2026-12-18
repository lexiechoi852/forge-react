import { describe, expect, it } from "vitest";

import type { Workout, WorkoutExercise, WorkoutSet } from "../api";
import { describeLastPerformance, findLastPerformance } from "./lastPerformance";

const BENCH = "bench-press";
const SQUAT = "back-squat";

function set(
  position: number,
  reps: number | null,
  weight: number | null,
  duration: number | null = null,
): WorkoutSet {
  return { id: `set-${position}`, position, reps, duration, weight_kg: weight };
}

function entry(
  exerciseId: string,
  sets: WorkoutSet[],
  loadType: WorkoutExercise["load_type"] = "barbell",
): WorkoutExercise {
  return {
    id: `we-${exerciseId}`,
    notes: null,
    load_type: loadType,
    exercise: { id: exerciseId, name: exerciseId, description: null, tracking_type: "reps" },
    sets,
  } as WorkoutExercise;
}

function workout(id: string, date: string, exercises: WorkoutExercise[]): Workout {
  return { id, date, notes: null, activity_type: "strength_training", exercises };
}

// Newest first, as GET /workouts returns them.
const history = [
  workout("w3", "2026-12-16", [entry(SQUAT, [set(1, 5, 100)])]),
  workout("w2", "2026-12-14", [entry(BENCH, [set(2, 3, 62.5), set(1, 5, 60)])]),
  workout("w1", "2026-12-10", [entry(BENCH, [set(1, 5, 57.5)])]),
];

describe("findLastPerformance", () => {
  it("finds the most recent workout with the exercise", () => {
    const last = findLastPerformance(history, BENCH, { onOrBefore: "2026-12-18" });
    expect(last?.workoutId).toBe("w2");
    expect(last?.date).toBe("2026-12-14");
  });

  it("puts the sets in the order they were done", () => {
    const last = findLastPerformance(history, BENCH, { onOrBefore: "2026-12-18" });
    expect(last?.sets.map((s) => s.weight_kg)).toEqual([60, 62.5]);
  });

  it("ignores workouts after the form's date, so editing an old workout shows the one before it", () => {
    expect(findLastPerformance(history, BENCH, { onOrBefore: "2026-12-12" })?.workoutId).toBe("w1");
  });

  it("never offers the workout being edited as its own last time", () => {
    const last = findLastPerformance(history, BENCH, {
      onOrBefore: "2026-12-14",
      excludeWorkoutId: "w2",
    });
    expect(last?.workoutId).toBe("w1");
  });

  it("does not rely on the list being sorted", () => {
    const shuffled = [history[2], history[0], history[1]];
    expect(findLastPerformance(shuffled, BENCH, { onOrBefore: "2026-12-18" })?.workoutId).toBe(
      "w2",
    );
  });

  it("returns null for an exercise never done before", () => {
    expect(findLastPerformance(history, "deadlift", { onOrBefore: "2026-12-18" })).toBeNull();
  });
});

describe("describeLastPerformance", () => {
  it("lists weight and reps with the date and equipment", () => {
    const last = findLastPerformance(history, BENCH, { onOrBefore: "2026-12-18" })!;
    expect(describeLastPerformance(last, "reps")).toEqual({
      date: "Mon, Dec 14",
      equipment: "Barbell",
      sets: "60 kg × 5, 62.5 kg × 3",
    });
  });

  it("shows bodyweight sets as reps, and added weight with a plus", () => {
    const last = {
      workoutId: "w",
      date: "2026-12-14",
      loadType: "bodyweight" as const,
      sets: [set(1, 8, null), set(2, 6, 10)],
    };
    expect(describeLastPerformance(last, "reps").sets).toBe("8 reps, +10 kg × 6");
  });

  it("shows timed sets in seconds", () => {
    const last = {
      workoutId: "w",
      date: "2026-12-14",
      loadType: null,
      sets: [set(1, null, null, 45), set(2, null, 10, 40)],
    };
    const described = describeLastPerformance(last, "duration");
    expect(described.sets).toBe("45 s, 10 kg × 40 s");
    expect(described.equipment).toBeNull();
  });
});

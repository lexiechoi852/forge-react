import { describe, expect, it } from "vitest";

import type { Workout, WorkoutExercise } from "../api";
import { countSets, weeklySummary, workoutsThisWeek } from "./workoutStats";

function exercise(setCount: number): WorkoutExercise {
  return {
    id: `entry-${setCount}`,
    notes: null,
    load_type: "barbell",
    exercise: {} as WorkoutExercise["exercise"],
    sets: Array.from({ length: setCount }, (_, index) => ({
      id: `set-${index}`,
      position: index + 1,
      reps: 5,
      duration: null,
      weight_kg: 60,
    })),
  };
}

function workout(date: string, ...setsPerExercise: number[]): Workout {
  return {
    id: date,
    date,
    notes: null,
    activity_type: "strength_training",
    exercises: setsPerExercise.map(exercise),
  };
}

/** A local date and time, the way the browser's clock gives "today". */
function localDay(year: number, month: number, day: number, hour = 12) {
  return new Date(year, month - 1, day, hour);
}

describe("workoutsThisWeek", () => {
  // Wednesday Dec 16 2026, so this week is Monday Dec 14 to Sunday Dec 20.
  const wednesday = localDay(2026, 12, 16);

  it("keeps workouts from Monday through Sunday of the current week", () => {
    const workouts = [
      workout("2026-12-20"),
      workout("2026-12-14"),
      workout("2026-12-13"),
      workout("2026-12-21"),
    ];

    expect(workoutsThisWeek(workouts, wednesday).map((w) => w.date)).toEqual([
      "2026-12-20",
      "2026-12-14",
    ]);
  });

  it("starts the week on Monday, so on a Sunday the past six days still count", () => {
    const sunday = localDay(2026, 12, 20, 23);

    expect(workoutsThisWeek([workout("2026-12-14")], sunday)).toHaveLength(1);
  });

  it("resets on Monday morning", () => {
    const mondayMorning = localDay(2026, 12, 21, 0);

    expect(workoutsThisWeek([workout("2026-12-20")], mondayMorning)).toHaveLength(0);
  });

  it("handles a week that crosses into a new year", () => {
    const newYearsDay = localDay(2027, 1, 1);
    const workouts = [workout("2026-12-28"), workout("2027-01-03"), workout("2026-12-27")];

    expect(workoutsThisWeek(workouts, newYearsDay).map((w) => w.date)).toEqual([
      "2026-12-28",
      "2027-01-03",
    ]);
  });

  it("reads a workout date as a local day, not as midnight UTC", () => {
    // West of UTC, reading "2026-12-14" as midnight UTC lands on Sunday the 13th,
    // the week before. Run with TZ=America/Los_Angeles to exercise this.
    expect(workoutsThisWeek([workout("2026-12-14")], wednesday)).toHaveLength(1);
  });
});

describe("countSets", () => {
  it("adds up the sets across every exercise", () => {
    expect(countSets(workout("2026-12-15", 3, 2))).toBe(5);
  });

  it("is zero for a workout with no exercises", () => {
    expect(countSets(workout("2026-12-15"))).toBe(0);
  });
});

describe("weeklySummary", () => {
  const wednesday = localDay(2026, 12, 16);

  it("counts this week's workouts and the exercises logged in them", () => {
    const workouts = [
      workout("2026-12-15", 3),
      workout("2026-12-14", 3, 2),
      workout("2026-12-01", 4),
    ];

    expect(weeklySummary(workouts, wednesday)).toEqual({ workouts: 2, exercises: 3 });
  });

  it("is all zeros with no workouts", () => {
    expect(weeklySummary([], wednesday)).toEqual({ workouts: 0, exercises: 0 });
  });
});

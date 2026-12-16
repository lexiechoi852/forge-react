import { describe, expect, it } from "vitest";

import type { ExerciseFamily, Variation, Workout } from "../api";
import {
  chooseVariation,
  fromWorkout,
  newExercise,
  newSet,
  toWorkoutCreate,
  validateWorkout,
  weightLabel,
  type ExerciseDraft,
  type WorkoutDraft,
} from "./workoutForm";

const backSquat: Variation = {
  id: "back-squat",
  name: "Back squat",
  description: null,
  tracking_type: "reps",
  is_custom: false,
  load_types: ["barbell"],
  primary_muscles: ["quads", "glutes"],
  secondary_muscles: [],
};

const highPlank: Variation = {
  ...backSquat,
  id: "high-plank",
  name: "High plank",
  tracking_type: "duration",
  load_types: ["bodyweight"],
};

const variations = new Map([backSquat, highPlank].map((v) => [v.id, v]));

function exerciseWith(variation: Variation, sets: Partial<ExerciseDraft["sets"][number]>[]) {
  const exercise = chooseVariation({ ...newExercise(), familyId: "squat" }, variation);
  return { ...exercise, sets: sets.map((set) => ({ ...newSet(), ...set })) };
}

function draft(exercises: ExerciseDraft[]): WorkoutDraft {
  return { date: "2026-12-15", activityType: "strength_training", notes: "", exercises };
}

describe("newSet", () => {
  it("starts empty", () => {
    expect(newSet()).toMatchObject({ reps: "", duration: "", weight: "" });
  });

  it("copies the previous set's values under a new key", () => {
    const previous = { ...newSet(), reps: "5", weight: "60" };
    const next = newSet(previous);
    expect(next).toMatchObject({ reps: "5", duration: "", weight: "60" });
    expect(next.key).not.toBe(previous.key);
  });
});

describe("chooseVariation", () => {
  it("selects the variation's default equipment", () => {
    expect(chooseVariation(newExercise(), backSquat)).toMatchObject({
      variationId: "back-squat",
      loadType: "barbell",
    });
  });
});

describe("weightLabel", () => {
  it("asks for added weight on bodyweight movements", () => {
    expect(weightLabel("bodyweight")).toBe("Added weight (kg)");
    expect(weightLabel("barbell")).toBe("Weight (kg)");
    expect(weightLabel("")).toBe("Weight (kg)");
  });
});

describe("validateWorkout", () => {
  it("accepts a complete workout", () => {
    const workout = draft([exerciseWith(backSquat, [{ reps: "5", weight: "60" }])]);
    expect(validateWorkout(workout, variations)).toBeNull();
  });

  it.each([
    [{ ...draft([exerciseWith(backSquat, [{ reps: "5" }])]), date: "" }, "Choose a date."],
    [draft([]), "Add at least one exercise."],
    [draft([newExercise()]), "Exercise 1: choose a variation."],
    [
      draft([exerciseWith(backSquat, [{ reps: "5" }, { reps: "" }])]),
      "Exercise 1, set 2: enter reps.",
    ],
    [draft([exerciseWith(backSquat, [{ reps: "2.5" }])]), "Exercise 1, set 1: enter reps."],
    [
      draft([exerciseWith(highPlank, [{ duration: "0" }])]),
      "Exercise 1, set 1: enter a time in seconds.",
    ],
    [
      draft([exerciseWith(backSquat, [{ reps: "5", weight: "22.555" }])]),
      "Exercise 1, set 1: enter a weight from 0 to 9999.99 kg, up to 2 decimals.",
    ],
    [
      draft([exerciseWith(backSquat, [{ reps: "5", weight: "-1" }])]),
      "Exercise 1, set 1: enter a weight from 0 to 9999.99 kg, up to 2 decimals.",
    ],
  ])("reports the first problem: %#", (workout, message) => {
    expect(validateWorkout(workout, variations)).toBe(message);
  });
});

describe("toWorkoutCreate", () => {
  it("builds the API body with numbers, nulls and the tracked field only", () => {
    const squat = exerciseWith(backSquat, [
      { reps: "5", duration: "99", weight: "60" },
      { reps: "5", weight: "" },
    ]);
    const plank = exerciseWith(highPlank, [{ reps: "3", duration: "45", weight: "10.5" }]);
    const workout = { ...draft([squat, plank]), notes: "  Felt good  " };

    expect(toWorkoutCreate(workout, variations)).toEqual({
      date: "2026-12-15",
      activity_type: "strength_training",
      notes: "Felt good",
      exercises: [
        {
          exercise_id: "back-squat",
          load_type: "barbell",
          notes: null,
          sets: [
            { reps: 5, duration: null, weight_kg: 60 },
            { reps: 5, duration: null, weight_kg: null },
          ],
        },
        {
          exercise_id: "high-plank",
          load_type: "bodyweight",
          notes: null,
          sets: [{ reps: null, duration: 45, weight_kg: 10.5 }],
        },
      ],
    });
  });

  it("sends blank notes as null", () => {
    const workout = draft([exerciseWith(backSquat, [{ reps: "5" }])]);
    expect(toWorkoutCreate(workout, variations).notes).toBeNull();
  });
});

describe("fromWorkout", () => {
  const families: ExerciseFamily[] = [
    { id: "squat", name: "Squat", description: null, variations: [backSquat] },
    { id: "core", name: "Core", description: null, variations: [highPlank] },
  ];

  const saved: Workout = {
    id: "w1",
    date: "2026-12-15",
    notes: null,
    activity_type: "bouldering",
    exercises: [
      {
        id: "e1",
        notes: "Knees out",
        load_type: "barbell",
        exercise: {
          id: "back-squat",
          name: "Back squat",
          description: null,
          tracking_type: "reps",
        },
        sets: [
          { id: "s1", position: 1, reps: 5, duration: null, weight_kg: 60 },
          { id: "s2", position: 2, reps: 3, duration: null, weight_kg: 22.5 },
        ],
      },
      {
        id: "e2",
        notes: null,
        load_type: null,
        exercise: {
          id: "high-plank",
          name: "High plank",
          description: null,
          tracking_type: "duration",
        },
        sets: [{ id: "s3", position: 1, reps: null, duration: 45, weight_kg: null }],
      },
    ],
  };

  it("turns a saved workout into form text, finding each variation's family", () => {
    const draft = fromWorkout(saved, families);

    expect(draft).toMatchObject({ date: "2026-12-15", activityType: "bouldering", notes: "" });
    const [squat, plank] = draft.exercises;
    expect(squat).toMatchObject({
      familyId: "squat",
      variationId: "back-squat",
      loadType: "barbell",
    });
    expect(squat.sets.map(({ reps, duration, weight }) => ({ reps, duration, weight }))).toEqual([
      { reps: "5", duration: "", weight: "60" },
      { reps: "3", duration: "", weight: "22.5" },
    ]);
    expect(plank.familyId).toBe("core");
    expect(plank.sets[0]).toMatchObject({ reps: "", duration: "45", weight: "" });
  });

  it("leaves equipment that was never recorded empty instead of picking one", () => {
    expect(fromWorkout(saved, families).exercises[1].loadType).toBe("");
  });

  it("gives every row its own key", () => {
    const draft = fromWorkout(saved, families);
    const keys = draft.exercises.flatMap((e) => [e.key, ...e.sets.map((s) => s.key)]);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("sends back what was saved when nothing is changed, exercise notes included", () => {
    const body = toWorkoutCreate(fromWorkout(saved, families), variations);

    expect(body).toEqual({
      date: "2026-12-15",
      activity_type: "bouldering",
      notes: null,
      exercises: [
        {
          exercise_id: "back-squat",
          load_type: "barbell",
          notes: "Knees out",
          sets: [
            { reps: 5, duration: null, weight_kg: 60 },
            { reps: 3, duration: null, weight_kg: 22.5 },
          ],
        },
        {
          exercise_id: "high-plank",
          load_type: null,
          notes: null,
          sets: [{ reps: null, duration: 45, weight_kg: null }],
        },
      ],
    });
  });
});

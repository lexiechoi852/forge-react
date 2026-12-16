import type {
  ActivityType,
  ExerciseFamily,
  LoadType,
  Variation,
  Workout,
  WorkoutCreate,
} from "../api";

// The form keeps what the user typed as strings; numbers are made only when sending.

export type SetDraft = { key: string; reps: string; duration: string; weight: string };

export type ExerciseDraft = {
  key: string;
  familyId: string;
  variationId: string;
  loadType: LoadType | "";
  /** Not shown in the form; kept so that saving an edit does not erase it. */
  notes: string | null;
  sets: SetDraft[];
};

export type WorkoutDraft = {
  date: string;
  activityType: ActivityType;
  notes: string;
  exercises: ExerciseDraft[];
};

/** A new set row; given the previous set, it starts with that set's values. */
export function newSet(previous?: SetDraft): SetDraft {
  return {
    key: crypto.randomUUID(),
    reps: previous?.reps ?? "",
    duration: previous?.duration ?? "",
    weight: previous?.weight ?? "",
  };
}

export function newExercise(): ExerciseDraft {
  return {
    key: crypto.randomUUID(),
    familyId: "",
    variationId: "",
    loadType: "",
    notes: null,
    sets: [newSet()],
  };
}

export function chooseVariation(exercise: ExerciseDraft, variation: Variation): ExerciseDraft {
  return { ...exercise, variationId: variation.id, loadType: variation.load_types[0] ?? "" };
}

export function weightLabel(loadType: LoadType | "") {
  return loadType === "bodyweight" ? "Added weight (kg)" : "Weight (kg)";
}

const WHOLE_NUMBER = /^\d+$/;
// Matches the API: 0 to 9999.99, at most 2 decimals.
const WEIGHT = /^\d{1,4}(\.\d{1,2})?$/;

function isPositiveWholeNumber(value: string) {
  return WHOLE_NUMBER.test(value.trim()) && Number(value) > 0;
}

/** The first problem in the form, worded for the user, or null when it can be sent. */
export function validateWorkout(
  workout: WorkoutDraft,
  variations: Map<string, Variation>,
): string | null {
  if (!workout.date) return "Choose a date.";
  if (workout.exercises.length === 0) return "Add at least one exercise.";

  for (const [exerciseIndex, exercise] of workout.exercises.entries()) {
    const exerciseLabel = `Exercise ${exerciseIndex + 1}`;
    const variation = variations.get(exercise.variationId);
    if (!variation) return `${exerciseLabel}: choose a variation.`;

    for (const [setIndex, set] of exercise.sets.entries()) {
      const setLabel = `${exerciseLabel}, set ${setIndex + 1}`;
      if (variation.tracking_type === "reps" && !isPositiveWholeNumber(set.reps)) {
        return `${setLabel}: enter reps.`;
      }
      if (variation.tracking_type === "duration" && !isPositiveWholeNumber(set.duration)) {
        return `${setLabel}: enter a time in seconds.`;
      }
      if (set.weight.trim() && !WEIGHT.test(set.weight.trim())) {
        return `${setLabel}: enter a weight from 0 to 9999.99 kg, up to 2 decimals.`;
      }
    }
  }
  return null;
}

/** The body for POST /workouts and PUT /workouts/{id}. Call only after validateWorkout returned null. */
export function toWorkoutCreate(
  workout: WorkoutDraft,
  variations: Map<string, Variation>,
): WorkoutCreate {
  return {
    date: workout.date,
    activity_type: workout.activityType,
    notes: workout.notes.trim() || null,
    exercises: workout.exercises.map((exercise) => {
      const tracksReps = variations.get(exercise.variationId)?.tracking_type === "reps";
      return {
        exercise_id: exercise.variationId,
        load_type: exercise.loadType || null,
        notes: exercise.notes,
        sets: exercise.sets.map((set) => ({
          reps: tracksReps ? Number(set.reps) : null,
          duration: tracksReps ? null : Number(set.duration),
          weight_kg: set.weight.trim() ? Number(set.weight) : null,
        })),
      };
    }),
  };
}

function toText(value: number | null) {
  return value === null ? "" : String(value);
}

/** A saved workout as a form draft, for editing. */
export function fromWorkout(workout: Workout, families: ExerciseFamily[]): WorkoutDraft {
  const familyOf = new Map(
    families.flatMap((family) => family.variations.map((v) => [v.id, family.id])),
  );
  return {
    date: workout.date,
    activityType: workout.activity_type,
    notes: workout.notes ?? "",
    exercises: workout.exercises.map((exercise) => ({
      key: crypto.randomUUID(),
      familyId: familyOf.get(exercise.exercise.id) ?? "",
      variationId: exercise.exercise.id,
      // Left empty when it was never recorded; the form shows "Not recorded".
      loadType: exercise.load_type ?? "",
      notes: exercise.notes,
      sets: exercise.sets.map((set) => ({
        key: crypto.randomUUID(),
        reps: toText(set.reps),
        duration: toText(set.duration),
        weight: toText(set.weight_kg),
      })),
    })),
  };
}

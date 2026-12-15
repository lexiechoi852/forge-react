import type { ActivityType, LoadType, MuscleGroup, TrackingType } from "../api";

export const activityLabels: Record<ActivityType, string> = {
  strength_training: "Strength training",
  bouldering: "Bouldering",
  badminton: "Badminton",
};

export const trackingLabels: Record<TrackingType, string> = {
  reps: "Reps",
  duration: "Timed",
};

export const loadLabels: Record<LoadType, string> = {
  bodyweight: "Bodyweight",
  barbell: "Barbell",
  dumbbell: "Dumbbell",
  kettlebell: "Kettlebell",
  machine: "Machine",
  cable: "Cable",
  band: "Band",
};

export const muscleLabels: Record<MuscleGroup, string> = {
  quads: "Quads",
  glutes: "Glutes",
  hamstrings: "Hamstrings",
  adductors: "Adductors",
  calves: "Calves",
  core: "Core",
  lower_back: "Lower back",
  upper_back: "Upper back",
  lats: "Lats",
  chest: "Chest",
  shoulders: "Shoulders",
  biceps: "Biceps",
  triceps: "Triceps",
  forearms: "Forearms",
};

/** "Quads, glutes" — a muscle list as one sentence-case phrase. */
export function listMuscles(muscles: MuscleGroup[]) {
  const text = muscles.map((muscle) => muscleLabels[muscle].toLowerCase()).join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

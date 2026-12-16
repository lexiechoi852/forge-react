import { authClient } from "./auth";
import { joinUrl } from "./utils/url";

const configuredApiUrl: string | undefined = import.meta.env.VITE_API_URL;

if (!configuredApiUrl) {
  throw new Error("VITE_API_URL is not set. Add it to .env, for example http://localhost:8000.");
}

// Checked above, so a plain string from here on, including inside functions.
const apiUrl: string = configuredApiUrl;

export type ActivityType = "strength_training" | "bouldering" | "badminton";

export type TrackingType = "reps" | "duration";

export type LoadType =
  | "bodyweight"
  | "barbell"
  | "dumbbell"
  | "kettlebell"
  | "machine"
  | "cable"
  | "band";

export type MuscleGroup =
  | "quads"
  | "glutes"
  | "hamstrings"
  | "adductors"
  | "calves"
  | "core"
  | "lower_back"
  | "upper_back"
  | "lats"
  | "chest"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "forearms";

/** One way to do a movement, from GET /exercise-families. */
export type Variation = {
  id: string;
  name: string;
  description: string | null;
  tracking_type: TrackingType;
  /** True for your own variations, false for the built-in catalog. */
  is_custom: boolean;
  /** Allowed equipment; the first is the default. */
  load_types: LoadType[];
  primary_muscles: MuscleGroup[];
  secondary_muscles: MuscleGroup[];
};

export type ExerciseFamily = {
  id: string;
  name: string;
  description: string | null;
  variations: Variation[];
};

export type Exercise = {
  id: string;
  name: string;
  description: string | null;
  tracking_type: TrackingType;
};

export type WorkoutSet = {
  id: string;
  position: number;
  reps: number | null;
  duration: number | null;
  weight_kg: number | null;
};

export type WorkoutExercise = {
  id: string;
  notes: string | null;
  load_type: LoadType | null;
  exercise: Exercise;
  sets: WorkoutSet[];
};

export type Workout = {
  id: string;
  date: string;
  notes: string | null;
  activity_type: ActivityType;
  exercises: WorkoutExercise[];
};

export type WorkoutSetCreate = {
  reps: number | null;
  duration: number | null;
  weight_kg: number | null;
};

export type WorkoutExerciseCreate = {
  exercise_id: string;
  load_type: LoadType | null;
  notes: string | null;
  sets: WorkoutSetCreate[];
};

export type WorkoutCreate = {
  date: string;
  activity_type: ActivityType;
  notes: string | null;
  exercises: WorkoutExerciseCreate[];
};

export class ApiError extends Error {
  readonly status: number;
  /** The server's own explanation, when it sent one as text (e.g. a 422 rule message). */
  readonly detail: string | null;

  constructor(status: number, message: string, detail: string | null = null) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

async function readDetail(response: Response): Promise<string | null> {
  try {
    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null && "detail" in body) {
      return typeof body.detail === "string" ? body.detail : null;
    }
  } catch {
    // Not JSON; there is no detail to show.
  }
  return null;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data } = await authClient.getSession();
  const token = data?.session.token;
  if (!token) {
    throw new ApiError(401, "You are signed out. Sign in again.");
  }

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(joinUrl(apiUrl, path), { ...init, headers });
  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Request failed (${response.status}).`,
      await readDetail(response),
    );
  }
  // 204 No Content (e.g. after a DELETE) has no body to read.
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return apiFetch<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function apiPut<T>(path: string, body: unknown): Promise<T> {
  return apiFetch<T>(path, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function apiDelete(path: string): Promise<void> {
  return apiFetch<void>(path, { method: "DELETE" });
}

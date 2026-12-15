import { authClient } from "./auth";

const apiUrl: string | undefined = import.meta.env.VITE_API_URL;

if (!apiUrl) {
  throw new Error("VITE_API_URL is not set. Add it to .env, for example http://localhost:8000.");
}

export type ActivityType = "strength_training" | "bouldering" | "badminton";

export type TrackingType = "reps" | "duration";

export type Exercise = {
  id: string;
  name: string;
  description: string | null;
  tracking_type: TrackingType;
};

export type WorkoutSet = {
  id: string;
  reps: number | null;
  duration: number | null;
};

export type WorkoutExercise = {
  id: string;
  notes: string | null;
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

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data } = await authClient.getSession();
  const token = data?.session.token;
  if (!token) {
    throw new ApiError(401, "You are signed out. Sign in again.");
  }

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${apiUrl}${path}`, { ...init, headers });
  if (!response.ok) {
    throw new ApiError(response.status, `Request failed (${response.status}).`);
  }
  return (await response.json()) as T;
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return apiFetch<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

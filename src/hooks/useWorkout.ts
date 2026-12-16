import { useEffect, useState } from "react";

import { ApiError, apiFetch, type Workout } from "../api";

export type WorkoutState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error" }
  | { status: "ready"; workout: Workout };

type Result = Exclude<WorkoutState, { status: "loading" }>;

/** Loads one of your workouts by id, with a retry. */
export function useWorkout(workoutId: string) {
  // Remember which id a result belongs to; a result for another id means "still loading".
  const [loaded, setLoaded] = useState<{ workoutId: string; result: Result } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    const finish = (result: Result) => {
      if (!ignore) setLoaded({ workoutId, result });
    };
    // The id comes from the address bar, so encode it before it goes into a path.
    apiFetch<Workout>(`/workouts/${encodeURIComponent(workoutId)}`).then(
      (workout) => finish({ status: "ready", workout }),
      (error: unknown) => {
        // 404: no such workout, or not yours. 422: the id is not a valid UUID.
        const notFound =
          error instanceof ApiError && (error.status === 404 || error.status === 422);
        finish({ status: notFound ? "not-found" : "error" });
      },
    );
    return () => {
      ignore = true;
    };
  }, [workoutId, attempt]);

  function retry() {
    setLoaded(null);
    setAttempt((current) => current + 1);
  }

  const state: WorkoutState =
    loaded?.workoutId === workoutId ? loaded.result : { status: "loading" };
  return { state, retry };
}

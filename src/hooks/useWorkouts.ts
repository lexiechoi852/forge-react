import { useEffect, useState } from "react";

import { apiFetch, type Workout } from "../api";

export type WorkoutsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; workouts: Workout[] };

/**
 * Loads your workouts, newest first, with a retry.
 *
 * Pass a `reloadKey` to fetch again whenever it changes. A reload keeps showing
 * the current workouts until the new ones arrive, so nothing flickers.
 */
export function useWorkouts(reloadKey?: unknown) {
  const [state, setState] = useState<WorkoutsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    apiFetch<Workout[]>("/workouts").then(
      (workouts) => {
        if (!ignore) setState({ status: "ready", workouts });
      },
      () => {
        if (!ignore) setState({ status: "error" });
      },
    );
    return () => {
      ignore = true;
    };
  }, [attempt, reloadKey]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((current) => current + 1);
  }

  return { state, retry };
}

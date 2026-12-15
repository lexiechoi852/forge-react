import { useEffect, useState } from "react";

import { apiFetch, type ExerciseFamily } from "../api";

export type ExerciseFamiliesState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; families: ExerciseFamily[] };

/** Loads the exercise catalog (built-in plus your own variations), with a retry. */
export function useExerciseFamilies() {
  const [state, setState] = useState<ExerciseFamiliesState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    apiFetch<ExerciseFamily[]>("/exercise-families").then(
      (families) => {
        if (!ignore) setState({ status: "ready", families });
      },
      () => {
        if (!ignore) setState({ status: "error" });
      },
    );
    return () => {
      ignore = true;
    };
  }, [attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((current) => current + 1);
  }

  return { state, retry };
}

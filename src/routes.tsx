import { createBrowserRouter, Navigate } from "react-router";
import App from "./App";
import { AuthGate } from "./components/AuthGate";
import { DashboardPage } from "./pages/DashboardPage";
import { EditWorkoutPage } from "./pages/EditWorkoutPage";
import { ExercisesPage } from "./pages/ExercisesPage";
import { HistoryPage } from "./pages/HistoryPage";
import { SignInPage } from "./pages/SignInPage";
import { SignUpPage } from "./pages/SignUpPage";
import { WorkoutDetailPage } from "./pages/WorkoutDetailPage";
import { WorkoutPage } from "./pages/WorkoutPage";
import { signUpOpen } from "./utils/signUp";

const router = createBrowserRouter([
  {
    element: <AuthGate allow="signed-out" />,
    children: [
      { path: "/sign-in", element: <SignInPage /> },
      {
        path: "/sign-up",
        // Closed builds send old links to sign-in instead of a dead page.
        element: signUpOpen ? <SignUpPage /> : <Navigate to="/sign-in" replace />,
      },
    ],
  },
  {
    element: <AuthGate allow="signed-in" />,
    children: [
      {
        path: "/",
        element: <App />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: "dashboard", element: <DashboardPage /> },
          { path: "workouts", element: <HistoryPage /> },
          { path: "workouts/new", element: <WorkoutPage /> },
          { path: "workouts/:workoutId", element: <WorkoutDetailPage /> },
          { path: "workouts/:workoutId/edit", element: <EditWorkoutPage /> },
          { path: "exercises", element: <ExercisesPage /> },
        ],
      },
    ],
  },
]);

export default router;

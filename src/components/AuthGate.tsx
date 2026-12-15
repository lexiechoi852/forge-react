import { Navigate, Outlet } from "react-router";
import { authClient } from "../auth";

type AuthGateProps = {
  allow: "signed-in" | "signed-out";
};

export function AuthGate({ allow }: AuthGateProps) {
  const { data, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div
        aria-busy="true"
        className="grid min-h-screen place-items-center text-sm text-text-secondary"
      >
        Loading…
      </div>
    );
  }

  const signedIn = data !== null;

  if (allow === "signed-in" && !signedIn) {
    return <Navigate to="/sign-in" replace />;
  }

  if (allow === "signed-out" && signedIn) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

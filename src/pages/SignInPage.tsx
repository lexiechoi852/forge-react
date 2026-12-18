import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import { authClient, authErrorMessage } from "../auth";
import { readField } from "../utils/form";
import { signUpOpen } from "../utils/signUp";

const fieldClass = "w-full rounded-xl border border-border bg-surface px-3 py-2.5 font-normal";

export function SignInPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setSubmitting(true);
    const message = await authErrorMessage(
      authClient.signIn.email({
        email: readField(form, "email"),
        password: readField(form, "password"),
      }),
    );
    setSubmitting(false);
    if (message) {
      setError(message);
      return;
    }
    void navigate("/dashboard", { replace: true });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
      <div className="flex w-full max-w-sm flex-col gap-6 rounded-3xl border border-border bg-surface p-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">Sign in</h1>
          <p className="mt-1 text-sm text-text-secondary">Welcome back. Log today's work.</p>
        </header>
        <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Email
            <input name="email" type="email" autoComplete="email" required className={fieldClass} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className={fieldClass}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="cursor-pointer rounded-xl bg-lime-400 px-4 py-2.5 text-sm font-semibold hover:bg-lime-300 disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
        {signUpOpen && (
          <p className="text-sm text-text-secondary">
            New here?{" "}
            <Link to="/sign-up" className="font-semibold text-text-primary underline">
              Create an account
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

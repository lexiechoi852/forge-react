import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import { authClient, authErrorMessage } from "../auth";
import { readField } from "../utils/form";

const fieldClass = "w-full rounded-xl border border-border bg-surface px-3 py-2.5 font-normal";

export function SignUpPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setSubmitting(true);
    const message = await authErrorMessage(
      authClient.signUp.email({
        name: readField(form, "name").trim(),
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
          <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-text-secondary">Start logging your workouts.</p>
        </header>
        <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Name
            <input name="name" autoComplete="name" required className={fieldClass} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Email
            <input name="email" type="email" autoComplete="email" required className={fieldClass} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              className={fieldClass}
            />
            <span className="text-xs font-normal text-text-secondary">At least 8 characters.</span>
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
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>
        <p className="text-sm text-text-secondary">
          Already have an account?{" "}
          <Link to="/sign-in" className="font-semibold text-text-primary underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

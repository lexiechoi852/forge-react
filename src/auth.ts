import { createAuthClient } from "@neon/neon-js/auth";
import { BetterAuthReactAdapter } from "@neon/neon-js/auth/react/adapters";

const authUrl: string | undefined = import.meta.env.VITE_NEON_AUTH_URL;

if (!authUrl) {
  throw new Error("VITE_NEON_AUTH_URL is not set. Copy it from the Neon Console into .env.");
}

export const authClient = createAuthClient(authUrl, {
  adapter: BetterAuthReactAdapter(),
});

type AuthResult = { error?: { message?: string } | null };

export async function authErrorMessage(request: Promise<AuthResult>): Promise<string | null> {
  try {
    const { error } = await request;
    return error ? (error.message ?? "Something went wrong. Try again.") : null;
  } catch {
    return "Could not reach the sign-in service. Check your connection and try again.";
  }
}

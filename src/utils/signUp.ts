type BuildEnv = { DEV: boolean; VITE_ALLOW_SIGN_UP?: string };

/**
 * Whether this build offers account creation. Forge has one owner, so production builds
 * leave it out; local development, and builds whose VITE_ALLOW_SIGN_UP is "true" (such as a
 * staging preview), keep it. Neon Auth and the API enforce this too: hiding it is not the lock.
 */
export function isSignUpOpen(env: BuildEnv): boolean {
  return env.DEV || env.VITE_ALLOW_SIGN_UP?.trim().toLowerCase() === "true";
}

export const signUpOpen = isSignUpOpen(import.meta.env);

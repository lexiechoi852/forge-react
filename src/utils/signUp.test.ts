import { describe, expect, it } from "vitest";

import { isSignUpOpen } from "./signUp";

describe("isSignUpOpen", () => {
  it("is open while developing locally", () => {
    expect(isSignUpOpen({ DEV: true })).toBe(true);
  });

  it("is closed in a production build unless the setting opens it", () => {
    expect(isSignUpOpen({ DEV: false })).toBe(false);
    expect(isSignUpOpen({ DEV: false, VITE_ALLOW_SIGN_UP: "" })).toBe(false);
    expect(isSignUpOpen({ DEV: false, VITE_ALLOW_SIGN_UP: "false" })).toBe(false);
  });

  it("is open in a build whose setting says true, such as a staging preview", () => {
    expect(isSignUpOpen({ DEV: false, VITE_ALLOW_SIGN_UP: "true" })).toBe(true);
    expect(isSignUpOpen({ DEV: false, VITE_ALLOW_SIGN_UP: " TRUE " })).toBe(true);
  });
});

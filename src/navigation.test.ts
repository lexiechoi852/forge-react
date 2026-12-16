import { describe, expect, it } from "vitest";

import { isNavItemActive, navigationItems } from "./navigation";

function activeAt(pathname: string) {
  return navigationItems
    .filter((item) => isNavItemActive(item, pathname))
    .map((item) => item.label);
}

describe("isNavItemActive", () => {
  it("lights each item on its own page", () => {
    expect(activeAt("/dashboard")).toEqual(["Home"]);
    expect(activeAt("/workouts")).toEqual(["History"]);
    expect(activeAt("/exercises")).toEqual(["Exercises"]);
  });

  it("keeps History lit on a single workout", () => {
    expect(activeAt("/workouts/3f1c2a9e-0000-4000-8000-000000000000")).toEqual(["History"]);
  });

  it("lights nothing on Log workout, which is not part of History", () => {
    expect(activeAt("/workouts/new")).toEqual([]);
    expect(activeAt("/workouts/new/")).toEqual([]);
  });

  it("tolerates a trailing slash", () => {
    expect(activeAt("/workouts/")).toEqual(["History"]);
  });

  it("does not match a path that only shares the same start", () => {
    expect(activeAt("/workoutsplanner")).toEqual([]);
  });
});

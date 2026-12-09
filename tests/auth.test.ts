import { describe, expect, it } from "vitest";
import {
  getInitials,
  getSafeRedirectPath,
  validateLoginInput,
} from "@/lib/auth";

describe("auth helpers", () => {
  it("validates name and email cleanly", () => {
    expect(validateLoginInput("Priya Sharma", "priya@example.com")).toEqual({
      valid: true,
    });
    expect(validateLoginInput("A", "priya@example.com").valid).toBe(false);
    expect(validateLoginInput("Priya", "not-an-email").valid).toBe(false);
  });

  it("extracts avatar initials", () => {
    expect(getInitials("Priya Sharma")).toBe("PS");
    expect(getInitials("Harish")).toBe("HA");
    expect(getInitials("")).toBe("G");
  });

  it("allows safe internal redirect paths and blocks external redirects", () => {
    expect(getSafeRedirectPath("/planner")).toBe("/planner");
    expect(getSafeRedirectPath(null)).toBe("/");
    expect(getSafeRedirectPath("https://evil.example.com")).toBe("/");
    expect(getSafeRedirectPath("//evil.example.com")).toBe("/");
  });
});

import { describe, expect, it } from "vitest";
import { getInitials, validateLoginInput } from "@/lib/auth";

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
});

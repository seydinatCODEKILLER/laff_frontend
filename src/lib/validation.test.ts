import { describe, expect, it } from "vitest";
import { PHONE_MOBILE, normalizePhone } from "./validation";

describe("normalizePhone", () => {
  it.each([
    ["77 123 45 67", "+221771234567"],
    ["+221 77 123 45 67", "+221771234567"],
    ["221771234567", "+221771234567"],
    ["00221771234567", "+221771234567"],
  ])("normalise %s", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
    expect(PHONE_MOBILE.test(expected)).toBe(true);
  });

  it("laisse un numéro invalide tel quel", () => {
    expect(normalizePhone("12345")).toBe("12345");
  });
});
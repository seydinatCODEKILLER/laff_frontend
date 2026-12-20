import { describe, expect, it } from "vitest";
import { registerSchema } from "./schemas";

const valid = {
  firstName: "Moussa",
  lastName: "Fall",
  phone: "77 123 45 67",
  email: "",
  role: "MERCHANT",
  password: "Laff2026!",
  confirmPassword: "Laff2026!",
};

describe("registerSchema", () => {
  it("normalise le téléphone et accepte un e-mail vide", () => {
    const result = registerSchema.parse(valid);
    expect(result.phone).toBe("+221771234567");
  });

  it("refuse deux mots de passe différents", () => {
    expect(registerSchema.safeParse({ ...valid, confirmPassword: "autre" }).success).toBe(false);
  });

  it("refuse le rôle ADMIN", () => {
    expect(registerSchema.safeParse({ ...valid, role: "ADMIN" }).success).toBe(false);
  });

  it("refuse un numéro fixe", () => {
    expect(registerSchema.safeParse({ ...valid, phone: "33 123 45 67" }).success).toBe(false);
  });
});

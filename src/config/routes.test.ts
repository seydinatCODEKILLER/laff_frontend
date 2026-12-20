import { describe, expect, it } from "vitest";
import { isProtectedPath, requiredRoleFor } from "./routes";

describe("routes", () => {
  it("associe chaque espace à son rôle", () => {
    expect(requiredRoleFor("/merchant/shops")).toBe("MERCHANT");
    expect(requiredRoleFor("/admin")).toBe("ADMIN");
  });

  it("ne confond pas un préfixe voisin", () => {
    expect(requiredRoleFor("/merchants")).toBeNull();
    expect(requiredRoleFor("/")).toBeNull();
  });

  it("protège les pages privées seulement", () => {
    expect(isProtectedPath("/account")).toBe(true);
    expect(isProtectedPath("/login")).toBe(false);
  });
});
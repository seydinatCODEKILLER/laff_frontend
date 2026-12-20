import { describe, expect, it } from "vitest";
import { isProtectedPath, requiredRoleFor, safeRedirectPath } from "./routes";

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

describe("safeRedirectPath", () => {
  it("accepte un chemin interne", () => {
    expect(safeRedirectPath("/merchant/shops?page=2")).toBe("/merchant/shops?page=2");
  });

  it.each(["//evil.com", "https://evil.com", "/api/shops", "", undefined])("refuse %s", (value) => {
    expect(safeRedirectPath(value)).toBeNull();
  });
});

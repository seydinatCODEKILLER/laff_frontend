import { describe, expect, it } from "vitest";
import { isProtectedPath, requiredRoleFor, ROLE_HOME, safeRedirectPath } from "./routes";

describe("routes", () => {
  it("associe chaque espace à son rôle", () => {
    expect(requiredRoleFor("/client/deliveries")).toBe("CLIENT");
    expect(requiredRoleFor("/merchant/shops")).toBe("MERCHANT");
    expect(requiredRoleFor("/admin")).toBe("ADMIN");
  });

  it("envoie chaque rôle vers son espace", () => {
    expect(ROLE_HOME.CLIENT).toBe("/client");
    expect(ROLE_HOME.MERCHANT).toBe("/merchant");
  });

  it("ne confond pas un préfixe voisin", () => {
    expect(requiredRoleFor("/merchants")).toBeNull();
    expect(requiredRoleFor("/clients")).toBeNull();
    expect(requiredRoleFor("/")).toBeNull();
  });

  it("protège les pages privées seulement", () => {
    expect(isProtectedPath("/client")).toBe(true);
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
// @vitest-environment node
import { describe, expect, it } from "vitest";
import { parseResponse } from "./envelope";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

describe("parseResponse", () => {
  it("extrait data et meta", async () => {
    const meta = { page: 1, limit: 20, total: 1 };
    const response = json({ success: true, statusCode: 200, data: [1], meta });
    await expect(parseResponse(response)).resolves.toEqual({ data: [1], meta });
  });

  it("accepte une réponse 204", async () => {
    const result = await parseResponse(new Response(null, { status: 204 }));
    expect(result.data).toBeUndefined();
  });

  it("transforme une erreur du backend en ApiError", async () => {
    const response = json(
      {
        success: false,
        statusCode: 400,
        error: { code: "BAD_REQUEST", message: "Données invalides", details: ["phone invalide"] },
      },
      400,
    );
    await expect(parseResponse(response)).rejects.toMatchObject({
      status: 400,
      code: "BAD_REQUEST",
      details: ["phone invalide"],
    });
  });

  it("gère une réponse qui n'est pas du JSON", async () => {
    await expect(parseResponse(new Response("<html>", { status: 502 }))).rejects.toMatchObject({
      status: 502,
      code: "UNKNOWN_ERROR",
    });
  });
});
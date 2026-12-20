import "server-only";
import { z } from "zod";

const schema = z.object({
  API_URL: z.url().transform((url) => url.replace(/\/+$/, "")),
  CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(
    `Variables d'environnement invalides :\n${z.prettifyError(parsed.error)}`,
  );
}

export const env = parsed.data;

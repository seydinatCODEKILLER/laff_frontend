import type { ApiError } from "@/lib/api/errors";

export function FormError({ error }: { error: ApiError | null }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
    >
      <p className="font-medium">{error.message}</p>
      {error.details.length > 0 && (
        <ul className="mt-1 list-disc pl-4">
          {error.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

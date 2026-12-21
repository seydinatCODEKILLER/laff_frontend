import type { SessionUser } from "@/lib/auth/types";
import type { ProfileValues } from "./schemas";

export type ProfileChanges = Partial<{ firstName: string; lastName: string; email: string }>;

/** Le backend refuse les champs inconnus : on n'envoie que ce qui a changé */
export function diffProfile(
  user: Pick<SessionUser, "firstName" | "lastName" | "email">,
  values: ProfileValues,
): ProfileChanges {
  const changes: ProfileChanges = {};
  if (values.firstName !== user.firstName) changes.firstName = values.firstName;
  if (values.lastName !== user.lastName) changes.lastName = values.lastName;
  if (values.email && values.email.toLowerCase() !== (user.email ?? "").toLowerCase()) {
    changes.email = values.email;
  }
  return changes;
}

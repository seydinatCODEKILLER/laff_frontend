export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export function validateImage(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return "Formats acceptés : JPEG, PNG ou WebP";
  if (file.size > IMAGE_MAX_BYTES) return "L'image dépasse 5 Mo";
  return null;
}

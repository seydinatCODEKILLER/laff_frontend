export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: string[] = [],
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "ApiError";
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;

export function getErrorMessage(error: unknown): string {
  return isApiError(error) ? error.message : "Une erreur inattendue est survenue";
}

export function ensureApiError(error: unknown): ApiError {
  return isApiError(error)
    ? error
    : new ApiError(500, "UNKNOWN_ERROR", "Une erreur inattendue est survenue", [], {
        cause: error,
      });
}

/** Pour afficher l'erreur d'une mutation : null tant qu'il n'y en a pas */
export const asApiError = (error: unknown): ApiError | null => (error ? ensureApiError(error) : null);
export class ServiceError extends Error {
  readonly code: string | null;
  readonly status: number | null;
  readonly details: string | null;

  constructor(message: string, options?: { code?: string | null; status?: number | null; details?: string | null }) {
    super(message);
    this.name = "ServiceError";
    this.code = options?.code ?? null;
    this.status = options?.status ?? null;
    this.details = options?.details ?? null;
  }
}

export function asServiceError(error: unknown): ServiceError {
  if (error instanceof ServiceError) return error;
  if (error && typeof error === "object" && "message" in error) {
    const value = error as { message?: unknown; code?: unknown; status?: unknown; details?: unknown };
    return new ServiceError(typeof value.message === "string" ? value.message : "Supabase request failed.", {
      code: typeof value.code === "string" ? value.code : null,
      status: typeof value.status === "number" ? value.status : null,
      details: typeof value.details === "string" ? value.details : null,
    });
  }
  return new ServiceError("Supabase request failed.");
}

export function throwIfError(error: unknown): void {
  if (error) throw asServiceError(error);
}

export function requireData<T>(data: T | null, message = "Supabase returned no row."): T {
  if (data === null) throw new ServiceError(message);
  return data;
}

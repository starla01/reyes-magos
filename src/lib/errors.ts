export type DomainErrorCode =
  | "NOT_FOUND"
  | "EVENT_NOT_ACTIVE"
  | "INVALID_STATE"
  | "FREE_LIMIT_REACHED"
  | "CUSTOMIZATION_INCOMPLETE"
  | "INVALID_INPUT";

/** Error de negocio con código estable para que los Route Handlers respondan el status correcto. */
export class DomainError extends Error {
  constructor(
    public code: DomainErrorCode,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "DomainError";
  }
}

export const HTTP_STATUS: Record<DomainErrorCode, number> = {
  NOT_FOUND: 404,
  EVENT_NOT_ACTIVE: 409,
  INVALID_STATE: 409,
  FREE_LIMIT_REACHED: 409,
  CUSTOMIZATION_INCOMPLETE: 422,
  INVALID_INPUT: 400,
};

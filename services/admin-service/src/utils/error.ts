export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(
    message = "Internal Server Error",
    statusCode = 500,
    code = "INTERNAL_SERVER_ERROR",
    details?: unknown,
  ) {
    super(message);

    this.statusCode = statusCode;
    this.code = code;
    this.details = details;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(
    message = "Invalid Data",
    code = "VALIDATION_ERROR",
    details?: unknown,
  ) {
    super(message, 400, code, details);
  }
}

export class BadRequestError extends AppError {
  constructor(
    message = "Bad Request",
    code = "BAD_REQUEST",
    details?: unknown,
  ) {
    super(message, 400, code, details);
  }
}

export class AuthError extends AppError {
  constructor(
    message = "Unauthorized",
    code = "UNAUTHORIZED",
    details?: unknown,
  ) {
    super(message, 401, code, details);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Forbidden", code = "FORBIDDEN", details?: unknown) {
    super(message, 403, code, details);
  }
}

export class NotFoundError extends AppError {
  constructor(
    message = "Resource Not Found",
    code = "NOT_FOUND",
    details?: unknown,
  ) {
    super(message, 404, code, details);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Conflict", code = "CONFLICT", details?: unknown) {
    super(message, 409, code, details);
  }
}

export class RateLimitError extends AppError {
  constructor(
    message = "Too Many Requests",
    code = "RATE_LIMIT_EXCEEDED",
    details?: unknown,
  ) {
    super(message, 429, code, details);
  }
}

export class DataBaseError extends AppError {
  constructor(
    message = "Database Error",
    code = "DATABASE_ERROR",
    details?: unknown,
  ) {
    super(message, 500, code, details);
  }
}

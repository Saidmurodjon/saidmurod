// Errors of the visitor sign-in API. The code travels as `error.message`
// because the web app translates it; the shared errorHandler does the rest.
import { HTTPException } from "hono/http-exception";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { AuthErrorCode } from "@saidmurod/shared";

const STATUS: Record<AuthErrorCode, ContentfulStatusCode> = {
  bad_request: 400,
  weak_password: 400,
  bad_token: 400,
  bad_credentials: 401,
  unauthorized: 401,
  blocked: 403,
  email_taken: 409,
  expired: 410,
  too_many: 429,
  not_configured: 503,
};

// One place for code → HTTP status, so the same code never gets two statuses.
export function authError(code: AuthErrorCode): HTTPException {
  return new HTTPException(STATUS[code], { message: code });
}

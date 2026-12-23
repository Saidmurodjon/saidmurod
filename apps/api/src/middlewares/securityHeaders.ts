import { secureHeaders } from "hono/secure-headers";

// Browser protections for API answers; the site's own pages get theirs in
// apps/web/functions/_middleware.ts. "same-site", not Hono's default
// "same-origin": the site and the API are on different subdomains. HSTS leaves
// other subdomains out, because not all of them are run from this repo.
export const securityHeaders = secureHeaders({
  contentSecurityPolicy: { frameAncestors: ["'none'"] },
  crossOriginResourcePolicy: "same-site",
  strictTransportSecurity: "max-age=31536000",
  xFrameOptions: "DENY",
});

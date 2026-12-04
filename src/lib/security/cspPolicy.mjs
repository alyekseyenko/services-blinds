/**
 * CSP policy builder — imported by next.config.mjs and re-exported from csp.ts for tests.
 */
export function buildContentSecurityPolicy(options = {}) {
  const reportUri = options.reportUri ?? "/api/csp-report";
  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'self'",
    "form-action 'self'",
    "script-src 'self' 'unsafe-inline' https://maps.googleapis.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://*.googleapis.com https://*.gstatic.com https://*.google.com",
    "connect-src 'self' https://maps.googleapis.com https://*.googleapis.com https://maps.gstatic.com",
    "worker-src 'self' blob:",
    `report-uri ${reportUri}`,
  ];
  return directives.join("; ");
}

/** @param {boolean} enforce */
export function cspHeaderName(enforce) {
  return enforce
    ? "Content-Security-Policy"
    : "Content-Security-Policy-Report-Only";
}
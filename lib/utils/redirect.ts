/**
 * Validates a redirect path to prevent open-redirect vulnerabilities.
 * Only relative paths starting with a single "/" are permitted.
 */
export function getSafeRedirectPath(
  candidate: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!candidate) {
    return fallback;
  }

  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }

  if (trimmed.includes("\\") || /^\/[a-zA-Z]+:/i.test(trimmed)) {
    return fallback;
  }

  return trimmed;
}

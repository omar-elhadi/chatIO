/**
 * Extract JWT token from Authorization header
 * Expected format: "Bearer <token>"
 * @param authHeader - Authorization header value
 * @returns Token string or null
 */
export function extractTokenFromHeader(authHeader?: string): string | null {
  if (!authHeader) return null;

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return null;
  }

  return parts[1];
}

/**
 * Extract JWT from Cookie
 * @param cookieHeader - Cookie header value
 * @param tokenName - Name of token cookie (default: 'auth_token')
 * @returns Token string or null
 */
export function extractTokenFromCookie(
  cookieHeader?: string,
  tokenName = "auth_token",
): string | null {
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split("; ");
  for (const cookie of cookies) {
    const [name, value] = cookie.split("=");
    if (name === tokenName) {
      return value;
    }
  }

  return null;
}

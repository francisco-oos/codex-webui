/**
 * Local access gate for the Aleyon audit branch.
 * A loopback listener is not a Windows user boundary.
 * Never expose this HTTP service beyond loopback.
 */
export const LOCAL_PASSWORD_ENV = "ALEYON_LOCAL_PASSWORD";
export const LOCAL_USERNAME = "aleyon";

export type LocalAccessResult =
  | { ok: true }
  | { ok: false; status: 401 | 403 | 503; error: string };

export function validateLocalAccess(
  url: string,
  host: string | null,
  authorization: string | null,
  password: string | undefined,
): LocalAccessResult {
  let hostname: string;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { ok: false, status: 403, error: "Invalid local URL" };
    }
    hostname = parsed.hostname.toLowerCase();
  } catch {
    return { ok: false, status: 403, error: "Invalid local URL" };
  }
  if (
    !["127.0.0.1", "localhost", "[::1]"].includes(hostname) ||
    !host ||
    !/^(?:127\.0\.0\.1|localhost|\[::1\])(?::[0-9]{1,5})?$/i.test(host)
  ) {
    return { ok: false, status: 403, error: "Loopback access only" };
  }

  // Require a random 256-bit hexadecimal secret; never fall back to a public default.
  if (!password || !/^[a-fA-F0-9]{64}$/.test(password)) {
    return { ok: false, status: 503, error: "Local access password is not configured" };
  }

  const expected = "Basic " + btoa(LOCAL_USERNAME + ":" + password);
  if (!authorization || authorization.length !== expected.length) {
    return { ok: false, status: 401, error: "Local authentication required" };
  }
  let difference = 0;
  for (let i = 0; i < expected.length; i++) {
    difference |= expected.charCodeAt(i) ^ authorization.charCodeAt(i);
  }
  if (difference !== 0) {
    return { ok: false, status: 401, error: "Local authentication required" };
  }
  return { ok: true };
}

/** Pilot only: deny escalation until interactive human approvals are implemented. */
export function validatePilotPolicy(sandbox: unknown, approvalPolicy: unknown): string | null {
  if (sandbox !== "read-only" && sandbox !== "workspace-write") {
    return "Pilot requires read-only or workspace-write sandbox";
  }
  if (approvalPolicy !== "never") {
    return "Pilot requires approval policy never; use official CLI for interactive approvals";
  }
  return null;
}

// Helpers for api/neon-auth.ts, which forwards sign-in requests to Neon Auth so the
// browser only ever talks to Forge's own domain and the session cookie is first-party.
// (The leading underscore keeps Vercel from deploying this folder as functions.)

// The query parameter vercel.json uses to pass the path after /neon-auth/.
export const PATH_PARAMETER = "path";

// Only these request headers go to Neon. Host and the x-forwarded-* headers are left out:
// they name Forge's domain, and Neon Auth rejects requests for a host it does not serve.
const FORWARDED_REQUEST_HEADERS = ["accept", "authorization", "content-type", "cookie", "origin"];

// Response headers that describe the upstream connection or body encoding rather than the
// content. fetch() has already decoded the body, so its encoding and length no longer apply.
const DROPPED_RESPONSE_HEADERS = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "keep-alive",
  "set-cookie",
  "transfer-encoding",
]);

export function upstreamUrl(upstream: string, requestUrl: string): string {
  const incoming = new URL(requestUrl);
  const path = incoming.searchParams.get(PATH_PARAMETER) ?? "";
  incoming.searchParams.delete(PATH_PARAMETER);
  const query = incoming.searchParams.toString();
  return `${upstream.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}${query ? `?${query}` : ""}`;
}

export function requestHeadersForUpstream(incoming: Headers): Headers {
  const headers = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = incoming.get(name);
    if (value !== null) headers.set(name, value);
  }
  return headers;
}

export function stripCookieDomain(cookie: string): string {
  return cookie
    .split(";")
    .filter((part) => !/^\s*domain\s*=/i.test(part))
    .join(";");
}

export function responseHeadersForBrowser(upstream: Headers): Headers {
  const headers = new Headers();
  for (const [name, value] of upstream) {
    if (!DROPPED_RESPONSE_HEADERS.has(name)) headers.set(name, value);
  }
  // Each cookie is appended on its own; joining them into one header would corrupt them.
  for (const cookie of upstream.getSetCookie()) {
    headers.append("set-cookie", stripCookieDomain(cookie));
  }
  return headers;
}

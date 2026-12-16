// Vercel Function behind /neon-auth/* (see vercel.json). It forwards each request to
// Neon Auth and returns the answer, so sign-in cookies are set on Forge's own domain.
// iOS blocks Neon's cookies as third-party in Home Screen apps; first-party ones are kept.

import {
  requestHeadersForUpstream,
  responseHeadersForBrowser,
  upstreamUrl,
} from "./_lib/authProxy.js";

async function forward(request: Request): Promise<Response> {
  // Server-side setting: forge-prod's Neon Auth URL. It is never sent to the browser.
  const upstream = process.env.NEON_AUTH_UPSTREAM;
  if (!upstream) {
    return Response.json({ error: "NEON_AUTH_UPSTREAM is not set" }, { status: 500 });
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const response = await fetch(upstreamUrl(upstream, request.url), {
    method: request.method,
    headers: requestHeadersForUpstream(request.headers),
    body: hasBody ? await request.arrayBuffer() : undefined,
    // Pass redirects to the browser rather than following them here.
    redirect: "manual",
  });

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeadersForBrowser(response.headers),
  });
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
export const OPTIONS = forward;

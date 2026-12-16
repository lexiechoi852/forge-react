import { describe, expect, it } from "vitest";

import {
  requestHeadersForUpstream,
  responseHeadersForBrowser,
  stripCookieDomain,
  upstreamUrl,
} from "./authProxy.js";

const UPSTREAM = "https://ep-example.neonauth.example.tech/neondb/auth";

describe("upstreamUrl", () => {
  it("maps the rewritten path onto Neon Auth's address", () => {
    expect(upstreamUrl(UPSTREAM, "https://forge.example/api/neon-auth?path=get-session")).toBe(
      `${UPSTREAM}/get-session`,
    );
  });

  it("keeps nested paths and the caller's own query, without the routing parameter", () => {
    expect(
      upstreamUrl(
        `${UPSTREAM}/`,
        "https://forge.example/api/neon-auth?path=sign-in%2Femail&callbackURL=%2Fdashboard",
      ),
    ).toBe(`${UPSTREAM}/sign-in/email?callbackURL=%2Fdashboard`);
  });
});

describe("requestHeadersForUpstream", () => {
  it("forwards what Neon Auth needs and drops headers naming our own host", () => {
    const headers = requestHeadersForUpstream(
      new Headers({
        host: "forge.example",
        "x-forwarded-host": "forge.example",
        "x-forwarded-for": "203.0.113.7",
        "x-vercel-id": "iad1::abc",
        cookie: "session=abc",
        origin: "https://forge.example",
        "content-type": "application/json",
        accept: "application/json",
        authorization: "Bearer token",
      }),
    );

    expect(Object.fromEntries(headers)).toEqual({
      cookie: "session=abc",
      origin: "https://forge.example",
      "content-type": "application/json",
      accept: "application/json",
      authorization: "Bearer token",
    });
  });
});

describe("stripCookieDomain", () => {
  it("removes the Domain attribute so the cookie belongs to the app's own domain", () => {
    expect(
      stripCookieDomain(
        "__Secure-session=abc; Domain=neonauth.example.tech; Path=/; HttpOnly; Secure; SameSite=Lax",
      ),
    ).toBe("__Secure-session=abc; Path=/; HttpOnly; Secure; SameSite=Lax");
  });

  it("leaves a cookie without a Domain attribute unchanged", () => {
    expect(stripCookieDomain("session=abc; Path=/; HttpOnly")).toBe(
      "session=abc; Path=/; HttpOnly",
    );
  });
});

describe("responseHeadersForBrowser", () => {
  it("keeps every cookie separately and drops headers that no longer describe the body", () => {
    const upstream = new Headers({
      "content-type": "application/json",
      "content-encoding": "gzip",
      "content-length": "120",
      connection: "keep-alive",
      "transfer-encoding": "chunked",
    });
    upstream.append("set-cookie", "a=1; Domain=neonauth.example.tech; Path=/; Secure");
    upstream.append("set-cookie", "b=2; Path=/; HttpOnly");

    const headers = responseHeadersForBrowser(upstream);

    expect(headers.get("content-type")).toBe("application/json");
    expect(headers.has("content-encoding")).toBe(false);
    expect(headers.has("content-length")).toBe(false);
    expect(headers.has("connection")).toBe(false);
    expect(headers.has("transfer-encoding")).toBe(false);
    expect(headers.getSetCookie()).toEqual(["a=1; Path=/; Secure", "b=2; Path=/; HttpOnly"]);
  });
});

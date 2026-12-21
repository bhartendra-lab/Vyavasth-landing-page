import { test } from "node:test";
import assert from "node:assert/strict";
import resolveRouteData from "next/dist/build/webpack/loaders/metadata/resolve-route-data.js";
import { isDevHost, robotsFor } from "./robots.ts";
import nextConfig from "../next.config.ts";

// The exact robots.txt production served before the dev host rule was added.
const PRODUCTION =
  "User-Agent: *\nAllow: /\nDisallow: /api/\n\nHost: https://vyavasth.in\nSitemap: https://vyavasth.in/sitemap.xml\n";

const text = (host: string | null) => resolveRouteData.resolveRobots(robotsFor(host));

test("production robots.txt is unchanged", () => {
  for (const host of ["vyavasth.in", "www.vyavasth.in", "localhost:3000", null]) {
    assert.equal(text(host), PRODUCTION, `host ${host}`);
  }
});

test("a dev host disallows everything", () => {
  assert.equal(text("dev.vyavasth.in"), "User-Agent: *\nDisallow: /\n\n");
});

test("only hosts starting with dev. count as dev", () => {
  assert.ok(isDevHost("DEV.vyavasth.in:443"));
  for (const h of ["vyavasth.in", "devvyavasth.in", "my.dev.vyavasth.in", ""]) assert.ok(!isDevHost(h), h);
});

test("the noindex header rule matches dev hosts only", async () => {
  const rules = (await nextConfig.headers!()).filter((r) =>
    r.headers.some((h) => h.key === "X-Robots-Tag"),
  );
  assert.equal(rules.length, 1);
  assert.equal(rules[0].headers[0].value, "noindex, nofollow");
  assert.equal(rules[0].source, "/:path*");
  const value = rules[0].has?.[0].value ?? "";
  // Next anchors the pattern; the Cloudflare adapter does not. Check both.
  for (const re of [new RegExp(`^${value}$`), new RegExp(value)]) {
    assert.ok(re.test("dev.vyavasth.in"));
    for (const h of ["vyavasth.in", "www.vyavasth.in", "my.dev.vyavasth.in"]) assert.ok(!re.test(h), h);
  }
});

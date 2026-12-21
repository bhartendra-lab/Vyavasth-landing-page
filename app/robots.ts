import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { robotsFor } from "@/lib/robots";

// Reads the request host, so this renders per request.
export default async function robots(): Promise<MetadataRoute.Robots> {
  return robotsFor((await headers()).get("host"));
}

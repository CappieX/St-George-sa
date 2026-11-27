import { getClientEnv } from "@/config/env.client";

export const siteUrl = new URL(
  getClientEnv().siteUrl ?? "https://saint-george-fc.vercel.app",
);

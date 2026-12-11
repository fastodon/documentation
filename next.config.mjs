import { createMDX } from "fumadocs-mdx/next"

/** FASTODON_API points the build at another copy of the API, such as `wrangler dev`'s. */
const api = process.env.FASTODON_API ?? "https://api.fastodon.org"

// The releases the docs cover, newest first, as in v5.0.0. Read once per build, so a new release
// appears on the next one. Before the first release the list is empty.
const listed = await fetch(`${api}/releases`)
if (!listed.ok) throw new Error(`${api}/releases answered ${listed.status}`)
const versions = (await listed.json()).map((release) => release.tag)

/** @type {import("next").NextConfig} */
const config = {
  // Read by lib/platforms.ts, in the browser too.
  env: { FASTODON_VERSIONS: versions.join(" ") },
  // Plain HTML/CSS/JS in out/, served by Cloudflare Pages at docs.fastodon.org.
  output: "export",
  // No Next.js image server in a static export.
  images: { unoptimized: true },
  reactStrictMode: true,
  // Don't write AGENTS.md on `next dev`: neither its rules nor its upgrade reminders.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

// Compiles content/**/*.mdx, which lib/source.ts collects.
export default createMDX()(config)

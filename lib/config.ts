/**
 * Where everything lives. Override the docs' origin with NEXT_PUBLIC_DOCS_URL, e.g. to point at
 * localhost while developing.
 */

export const docsUrl = (process.env.NEXT_PUBLIC_DOCS_URL || "https://docs.fastodon.org").replace(/\/$/, "")
export const demoUrl = "https://demo.fastodon.org"

export const github = {
  orgUrl: "https://github.com/fastodon",
}

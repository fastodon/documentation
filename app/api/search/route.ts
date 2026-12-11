import { createFromSource } from "fumadocs-core/search/server"
import { source } from "@/lib/source"

// Written once at build time to out/api/search; the search dialog downloads it.
export const dynamic = "force-static"
export const revalidate = false
export const { staticGET: GET } = createFromSource(source, { language: "english" })

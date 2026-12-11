import { DocsPage } from "fumadocs-ui/layouts/notebook/page"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Page not found", robots: { index: false } }

export default function NotFound() {
  return (
    <DocsPage full>
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <p className="text-b2 font-bold text-fd-primary">404</p>
        <h1 className="text-h5 font-bold">No such page in the docs</h1>
        <Link href="/" className="mt-3 font-semibold text-fd-primary underline underline-offset-4">
          Documentation home
        </Link>
      </div>
    </DocsPage>
  )
}

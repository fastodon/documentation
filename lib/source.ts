import { loader } from "fumadocs-core/source"
import { defineDocs } from "fumadocs-mdx/macro"

const docs = defineDocs({ dir: "content" })

// The docs have their own domain, so pages sit at the root: /reference/commands, not /docs/reference/commands.
export const source = loader({ baseUrl: "/", source: docs.toFumadocsSource() })

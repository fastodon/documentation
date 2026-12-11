import defaultMdxComponents from "fumadocs-ui/mdx"
import type { MDXComponents } from "mdx/types"
import { CommandTable } from "@/components/command-table"
import { EnvTable } from "@/components/env-table"
import { InstallSelector, Only, Requirements } from "@/components/install-selector"
import { PlatformCode, ReleaseCode } from "@/components/platform-code"

export function getMDXComponents(components?: MDXComponents) {
  return { ...defaultMdxComponents, CommandTable, EnvTable, InstallSelector, Only, PlatformCode, ReleaseCode, Requirements, ...components } satisfies MDXComponents
}

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>
}

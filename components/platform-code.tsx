import { highlight } from "fumadocs-core/highlight"
import defaultMdxComponents from "fumadocs-ui/mdx"
import { Only } from "@/components/install-selector"
import { codeThemes } from "@/lib/code-theme"
import { archiveName, directoryName, imageTag, type Platform, platforms, versions } from "@/lib/platforms"

// defaultColor: false keeps Shiki's theme background off, as in Markdown code blocks.
function render(code: string, lang: string) {
  return highlight(code.trim(), {
    lang,
    themes: codeThemes,
    defaultColor: false,
    components: { pre: defaultMdxComponents.pre },
  })
}

/**
 * A code block for each release and archive, highlighted at build time like any other code block,
 * of which the page shows the one for the reader's choice. `code` may use {version}, {archive},
 * {dir} and {platform}; `os` limits it to some systems, separated by spaces.
 */
export async function PlatformCode({ code, lang = "sh", os }: { code: string; lang?: string; os?: string }) {
  const systems = os?.split(/\s+/)
  const wanted = platforms.filter((platform) => !systems || systems.includes(platform.os))
  const fill = (version: string, platform: Platform) =>
    code
      .replaceAll("{archive}", archiveName(version, platform))
      .replaceAll("{dir}", directoryName(version, platform))
      .replaceAll("{platform}", platform.suffix)
      .replaceAll("{version}", version)
  const blocks = await Promise.all(
    versions.flatMap((version) =>
      wanted.map(async (platform) => ({ version, platform, block: await render(fill(version, platform), lang) })),
    ),
  )
  return blocks.map(({ version, platform, block }) => (
    <Only
      key={`${version}-${platform.suffix}`}
      version={version}
      method="binary"
      os={platform.os}
      arch={platform.arch}
      libc={platform.libc}
    >
      {block}
    </Only>
  ))
}

/**
 * A code block for each release, of which the page shows the chosen one. `code` may use {version},
 * as in v5.0.0, and {tag}, the image tag, as in 5.0.0.
 */
export async function ReleaseCode({ code, lang = "sh" }: { code: string; lang?: string }) {
  const blocks = await Promise.all(
    versions.map(async (version) => ({
      version,
      block: await render(code.replaceAll("{version}", version).replaceAll("{tag}", imageTag(version)), lang),
    })),
  )
  return blocks.map(({ version, block }) => (
    <Only key={version} version={version}>
      {block}
    </Only>
  ))
}

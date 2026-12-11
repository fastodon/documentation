"use client"
import { Fragment, type ReactNode, useId, useState } from "react"
import { Chevron, matches, SearchBox } from "@/components/reference-table"
import { type EnvVar, envGroups, envVars } from "@/lib/env"

const texts = new Map(
  envVars.map((entry) =>
    [entry, [entry.name, entry.description, entry.default, entry.group, ...(entry.details ?? [])].join(" ").toLowerCase()] as const,
  ),
)

/** A variable's name, free to wrap after each underscore; copying it gives the name unchanged. */
function Name({ name }: { name: string }) {
  const parts = name.split("_")
  // Each part's key is the name up to it, which is unique within the name.
  const keyed = parts.map((part, index) => ({ part, key: parts.slice(0, index + 1).join("_") }))
  return (
    <code>
      {keyed.map(({ part, key }, index) => (
        <Fragment key={key}>
          {index > 0 && (
            <>
              _<wbr />
            </>
          )}
          {part}
        </Fragment>
      ))}
    </code>
  )
}

/** Text with `code` spans and other variables' names set as code. */
function Prose({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\b[A-Z][A-Z0-9]*(?:_(?:[A-Z0-9]+|\*)?)+)/)
  const out: ReactNode[] = []
  let offset = 0
  parts.forEach((part, index) => {
    const key = `${offset}:${part}`
    offset += part.length
    if (index % 2 === 0) out.push(part)
    else out.push(<code key={key}>{part.replace(/^`|`$/g, "")}</code>)
  })
  return out
}

function Default({ value }: { value: string }) {
  return (
    <span className="text-fd-muted-foreground">
      {" "}
      Default {/\s/.test(value) ? value : <code>{value}</code>}.
    </span>
  )
}

function Row({ entry, open, onToggle }: { entry: EnvVar; open: boolean; onToggle: () => void }) {
  const id = useId()
  const description = (
    <span>
      <Prose text={entry.description} />
      {entry.default !== undefined && <Default value={entry.default} />}
    </span>
  )
  return (
    <>
      <tr>
        <td className="align-top">
          <Name name={entry.name} />
        </td>
        <td className="align-top">
          {entry.details ? (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={id}
              onClick={onToggle}
              className="flex w-full items-center gap-2 text-left"
            >
              {description}
              <Chevron open={open} />
            </button>
          ) : (
            description
          )}
        </td>
      </tr>
      {entry.details && open && (
        <tr id={id}>
          <td colSpan={2}>
            <div className="flex flex-col gap-3 py-1 text-sm">
              {entry.details.map((paragraph) => (
                <p key={paragraph} className="my-0! text-fd-muted-foreground">
                  <Prose text={paragraph} />
                </p>
              ))}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

/** Every environment variable in one table, with a box that filters it as you type. */
export function EnvTable() {
  const [query, setQuery] = useState("")
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set())
  const shown = envVars.filter((entry) => matches(texts.get(entry) ?? "", query))
  const toggle = (name: string) =>
    setOpened((previous) => {
      const next = new Set(previous)
      if (!next.delete(name)) next.add(name)
      return next
    })

  return (
    <>
      <SearchBox
        label="Search environment variables"
        placeholder={`Search ${envVars.length} variables`}
        value={query}
        onChange={setQuery}
      />
      {shown.length === 0 && <p>No variable matches “{query}”.</p>}
      {envGroups.map((group) => {
        const rows = shown.filter((entry) => entry.group === group)
        if (rows.length === 0) return null
        return (
          <Fragment key={group}>
            <h2 id={group.toLowerCase()} className="scroll-mt-24">
              {group}
            </h2>
            <div className="relative my-6 overflow-auto prose-no-margin">
              {/* Fixed columns, the same in every group, so opening a row or filtering doesn't resize them. */}
              <table className="w-full min-w-2xl table-fixed">
                <colgroup>
                  <col className="w-2/5" />
                  <col />
                </colgroup>
                <tbody>
                  {rows.map((entry) => (
                    <Row
                      key={entry.name}
                      entry={entry}
                      open={opened.has(entry.name)}
                      onToggle={() => toggle(entry.name)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </Fragment>
        )
      })}
    </>
  )
}

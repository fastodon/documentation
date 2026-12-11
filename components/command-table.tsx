"use client"
import { Fragment, useId, useState } from "react"
import { Chevron, matches, SearchBox } from "@/components/reference-table"
import { type Command, type CommandGroup, commands } from "@/lib/commands"

const groups: CommandGroup[] = ["Server", "Database", "Tasks", "Admin"]

function summaryText(entry: Command) {
  return ["mastodon", entry.command, entry.usage, entry.description, entry.group].join(" ").toLowerCase()
}

function fullText(entry: Command) {
  const options = (entry.options ?? []).flatMap((option) => option.names.concat(option.choices ?? []))
  return [summaryText(entry), ...options, ...(entry.details ?? [])].join(" ").toLowerCase()
}

const texts = new Map(commands.map((entry) => [entry, fullText(entry)]))

/** A paragraph with its flags set as code, as they are elsewhere on the page. */
function Prose({ text }: { text: string }) {
  const parts = text.split(/(--[a-z0-9][a-z0-9-]*)/)
  let offset = 0
  return parts.map((part, index) => {
    const key = `${offset}:${part}`
    offset += part.length
    return index % 2 ? <code key={key} className="whitespace-nowrap">{part}</code> : part
  })
}

function Details({ entry }: { entry: Command }) {
  return (
    <div className="flex flex-col gap-3 py-1 text-sm">
      {entry.options && (
        <dl className="my-0! grid grid-cols-[max-content_1fr] items-baseline gap-x-4 gap-y-1">
          {entry.options.map((option) => (
            <Fragment key={option.names.join()}>
              <dt className="mt-0">
                <code>
                  {option.names.join(", ")}
                  {option.value && ` ${option.value}`}
                </code>
              </dt>
              <dd className="mt-0 ps-0 text-fd-muted-foreground">
                {option.choices && <>One of {option.choices.join(", ")}. </>}
                {option.default && <>Default {option.default}.</>}
              </dd>
            </Fragment>
          ))}
        </dl>
      )}
      {entry.details?.map((paragraph) => (
        <p key={paragraph} className="my-0! text-fd-muted-foreground">
          <Prose text={paragraph} />
        </p>
      ))}
    </div>
  )
}

function Row({ entry, open, onToggle }: { entry: Command; open: boolean; onToggle: () => void }) {
  const id = useId()
  const more = Boolean(entry.options || entry.details)
  return (
    <>
      <tr>
        <td className="align-top whitespace-nowrap">
          <code>
            {entry.command}
            {entry.usage && <span className="text-fd-muted-foreground"> {entry.usage}</span>}
          </code>
        </td>
        <td className="align-top">
          {more ? (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={id}
              onClick={onToggle}
              className="flex w-full items-center gap-2 text-left"
            >
              {entry.description}
              <Chevron open={open} />
            </button>
          ) : (
            entry.description
          )}
        </td>
      </tr>
      {more && open && (
        <tr id={id}>
          <td colSpan={2}>
            <Details entry={entry} />
          </td>
        </tr>
      )}
    </>
  )
}

/** Every `mastodon` command in one table, with a box that filters it as you type. */
export function CommandTable() {
  const [query, setQuery] = useState("")
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set())
  const shown = commands.filter((entry) => matches(texts.get(entry) ?? "", query))
  const toggle = (command: string) =>
    setOpened((previous) => {
      const next = new Set(previous)
      if (!next.delete(command)) next.add(command)
      return next
    })

  return (
    <>
      <SearchBox
        label="Search commands"
        placeholder={`Search ${commands.length} commands and their options`}
        value={query}
        onChange={setQuery}
      />
      {shown.length === 0 && <p>No command matches “{query}”.</p>}
      {groups.map((group) => {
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
                  <col className="w-1/2" />
                  <col />
                </colgroup>
                <tbody>
                  {rows.map((entry) => (
                    <Row
                      key={entry.command}
                      entry={entry}
                      open={opened.has(entry.command)}
                      onToggle={() => toggle(entry.command)}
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

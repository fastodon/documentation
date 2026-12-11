"use client"
import { Popover, PopoverContent, PopoverTrigger } from "fumadocs-ui/components/ui/popover"
import { type KeyboardEvent, type ReactNode, useRef, useState, useSyncExternalStore } from "react"
import {
  AlpineIcon,
  AppleIcon,
  ArchIcon,
  BinaryIcon,
  ChipIcon,
  DebianIcon,
  DockerIcon,
  FedoraIcon,
  LinuxIcon,
  UbuntuIcon,
  WindowsIcon,
} from "@/components/platform-icons"
import {
  type Arch,
  architectures,
  architecturesFor,
  type Choice,
  defaultChoice,
  latestVersion,
  libcFor,
  type Method,
  methods,
  normalize,
  type Option,
  osOf,
  type System,
  systems,
  type Version,
  versionOptions,
  versions,
} from "@/lib/platforms"

/*
 * The reader's choice of version, method, system and CPU, shared by every selector and <Only> block
 * on the page. It is kept in the URL, so a link carries it. All but the version are also kept in
 * localStorage, so the next visit opens on the same setup and the latest release. The static HTML
 * is rendered with the default.
 */

const storageKey = "fastodon-install"
const keys = ["version", "method", "system", "arch"] as const
const saved = ["method", "system", "arch"] as const
const listeners = new Set<() => void>()
let current: Choice = defaultChoice
let loaded = false

function isChoice(value: Partial<Record<keyof Choice, unknown>>): value is Choice {
  return (
    typeof value.version === "string" &&
    methods.some((m) => m.value === value.method) &&
    systems.some((s) => s.value === value.system) &&
    architectures.some((a) => a.value === value.arch)
  )
}

function load() {
  if (loaded || typeof window === "undefined") return
  loaded = true
  let stored: Partial<Choice> = {}
  try {
    stored = JSON.parse(localStorage.getItem(storageKey) ?? "{}")
  } catch {
    // A broken saved value is ignored.
  }
  const params = new URLSearchParams(window.location.search)
  const fromUrl = Object.fromEntries(keys.flatMap((key) => (params.has(key) ? [[key, params.get(key)]] : [])))
  // Links from before the distributions were added name the system as os=macos or os=windows.
  const os = params.get("os")
  if (!params.has("system") && (os === "macos" || os === "windows")) fromUrl.system = os
  const candidate = { ...defaultChoice, ...stored, version: latestVersion, ...fromUrl }
  if (!versions.some((v) => v === candidate.version)) candidate.version = latestVersion
  if (isChoice(candidate)) current = normalize(candidate)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Another tab changed the choice.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey) return
    loaded = false
    load()
    listener()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

function getSnapshot() {
  load()
  return current
}

function getServerSnapshot() {
  return defaultChoice
}

function choose(change: Partial<Choice>) {
  current = normalize({ ...current, ...change })
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(saved.map((key) => [key, current[key]]))))
  } catch {
    // Private browsing may refuse storage; the URL still carries the choice.
  }
  const url = new URL(window.location.href)
  for (const key of keys) {
    if (current[key]) url.searchParams.set(key, current[key])
    else url.searchParams.delete(key)
  }
  window.history.replaceState(window.history.state, "", url)
  for (const listener of listeners) listener()
}

export function useChoice() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

const icons: Record<string, ReactNode> = {
  ubuntu: <UbuntuIcon />,
  debian: <DebianIcon />,
  fedora: <FedoraIcon />,
  arch: <ArchIcon />,
  alpine: <AlpineIcon />,
  linux: <LinuxIcon />,
  "linux-musl": <LinuxIcon />,
  macos: <AppleIcon />,
  windows: <WindowsIcon />,
  binary: <BinaryIcon />,
  docker: <DockerIcon />,
  x86_64: <ChipIcon />,
  aarch64: <ChipIcon />,
  armv7: <ChipIcon />,
}

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="ml-auto size-3.5 shrink-0 text-fd-muted-foreground"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  )
}

function Check() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="ml-auto size-3.5 shrink-0 text-fd-primary"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  )
}

function Label<T extends string>({ option }: { option: Option<T> }) {
  return (
    <>
      {icons[option.value]}
      <span>{option.label}</span>
      {option.badge && (
        <span className="rounded-full bg-fd-primary px-1 py-px text-xs font-semibold text-fd-primary-foreground">
          {option.badge}
        </span>
      )}
    </>
  )
}

/** A box in the sentence showing the current value; it opens a list of the others. */
function Dropdown<T extends string>({
  label,
  options,
  value,
  allowed,
  onChange,
}: {
  label: string
  options: Option<T>[]
  value: T
  allowed?: T[]
  onChange: (value: T) => void
}) {
  const [open, setOpen] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const shown = options.find((option) => option.value === value) ?? options[0]

  // Up and down arrows, Home and End move between the options; Radix handles Escape and Tab.
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = [...(list.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])]
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: buttons.length - 1 }[event.key]
    if (next === undefined || buttons.length === 0) return
    event.preventDefault()
    buttons[(next + buttons.length) % buttons.length].focus()
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`${label}: ${shown.label}`}
        className="inline-flex h-9 items-center gap-1 rounded-md border border-fd-border bg-fd-background px-2 text-sm font-medium whitespace-nowrap transition-colors hover:bg-fd-accent data-[state=open]:bg-fd-accent"
      >
        <Label option={shown} />
        <Chevron />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="min-w-(--radix-popover-trigger-width) bg-fd-popover p-1"
        onKeyDown={onKeyDown}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          list.current?.querySelector<HTMLButtonElement>('[aria-current="true"]')?.focus()
        }}
      >
        <div ref={list} className="flex flex-col">
          {options.map((option) => {
            const selected = option.value === value
            const disabled = allowed !== undefined && !allowed.includes(option.value)
            return (
              <div key={option.value} className={option.divider ? "mt-1 border-t border-fd-border pt-1" : undefined}>
                <button
                  type="button"
                  aria-current={selected || undefined}
                  disabled={disabled}
                  title={disabled ? "No build for this combination" : undefined}
                  onClick={() => {
                    onChange(option.value)
                    setOpen(false)
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left outline-none hover:bg-fd-accent focus-visible:bg-fd-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Label option={option} />
                  {selected && <Check />}
                </button>
              </div>
            )
          })}
        </div>
      </PopoverContent>
    </Popover>
  )
}

/**
 * The choices, set in a sentence as on nodejs.org/en/download:
 * "Install Fastodon [v5.0.0] on [Debian] running [amd64] using [Binary]".
 * Every <Only> block on the page follows them. `lead` starts the sentence.
 */
export function InstallSelector({ lead = "Install Fastodon" }: { lead?: string }) {
  const choice = useChoice()
  return (
    <div className="not-prose my-6 flex flex-wrap items-center gap-x-1.25 gap-y-2 text-sm">
      <span>{lead}</span>
      {versions.length > 0 && (
        <Dropdown
          label="Version"
          options={versionOptions}
          value={choice.version}
          onChange={(version: Version) => choose({ version })}
        />
      )}
      <span>on</span>
      <Dropdown label="System" options={systems} value={choice.system} onChange={(system: System) => choose({ system })} />
      <span>running</span>
      <Dropdown
        label="CPU"
        options={architectures}
        value={choice.arch}
        allowed={architecturesFor(choice.method, osOf(choice.system))}
        onChange={(arch: Arch) => choose({ arch })}
      />
      <span>using</span>
      <Dropdown label="Method" options={methods} value={choice.method} onChange={(method: Method) => choose({ method })} />
    </div>
  )
}

const releases: Record<System, string> = {
  ubuntu: "Ubuntu 24.04+",
  debian: "Debian 12+",
  fedora: "Fedora 44+",
  arch: "Arch Linux",
  alpine: "Alpine 3.23+",
  linux: "Linux, glibc 2.28+",
  "linux-musl": "Any Linux",
  macos: "macOS 11+",
  windows: "Windows 10+",
}

/** The minimum server for the chosen setup. */
export function Requirements() {
  const choice = useChoice()
  let system = releases[choice.system]
  if (choice.method === "docker") system = osOf(choice.system) === "linux" ? "Docker Engine with Compose" : "Docker Desktop"
  else if (choice.system === "linux" && choice.arch === "armv7") system = "Linux, glibc 2.35+"
  return (
    <div className="relative my-6 overflow-auto prose-no-margin">
      <table>
        <thead>
          <tr>
            <th>System</th>
            <th>CPU</th>
            <th>Memory</th>
            <th>Disk</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{system}</td>
            <td>1 core</td>
            <td>384 MB</td>
            <td>1 GB</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function matches(wanted: string | undefined, value: string) {
  return wanted === undefined || wanted.split(/\s+/).includes(value)
}

/**
 * Shows its children only for the matching choice. Each prop takes one value or several,
 * separated by spaces: <Only method="binary" os="macos windows">. `os` is linux, macos or windows;
 * `system` names a distribution, or linux or linux-musl for any other. `libc` only matches Linux
 * binaries.
 */
export function Only({
  version,
  method,
  os,
  system,
  arch,
  libc,
  children,
}: {
  version?: string
  method?: string
  os?: string
  system?: string
  arch?: string
  libc?: string
  children: ReactNode
}) {
  const choice = useChoice()
  const chosenOs = osOf(choice.system)
  const libcMatches =
    libc === undefined || (choice.method === "binary" && chosenOs === "linux" && matches(libc, libcFor(choice.system)))
  const show =
    matches(version, choice.version) &&
    matches(method, choice.method) &&
    matches(os, chosenOs) &&
    matches(system, choice.system) &&
    matches(arch, choice.arch) &&
    libcMatches
  return show ? children : null
}

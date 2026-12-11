/**
 * What a release ships, and the choices the install selector offers. Shared by the client-side
 * selector and the server components that render a code block per release and platform at build
 * time.
 */

/** A release, as in v5.0.0. */
export type Version = string
/**
 * The releases the steps can name, newest first, which next.config.mjs reads from the API at build
 * time. Empty before the first release.
 */
export const versions: Version[] = (process.env.FASTODON_VERSIONS ?? "").split(" ").filter(Boolean)
export const latestVersion: Version = versions[0] ?? ""

/** A release as a container image tag: the version without the `v`. */
export function imageTag(version: string) {
  return version.replace(/^v/, "")
}

export type Method = "binary" | "docker"
export type OS = "linux" | "macos" | "windows"
/**
 * The system the reader picks: a Linux distribution; any other Linux, with the glibc build or the
 * static musl one; macOS or Windows.
 */
export type System =
  | "debian"
  | "ubuntu"
  | "fedora"
  | "arch"
  | "alpine"
  | "linux"
  | "linux-musl"
  | "macos"
  | "windows"
export type Arch = "x86_64" | "aarch64" | "armv7"
/** Only Linux has two builds: glibc, or fully static with musl. */
export type Libc = "gnu" | "musl"

export interface Choice {
  version: Version
  method: Method
  system: System
  arch: Arch
}

export const defaultChoice: Choice = {
  version: latestVersion,
  method: "binary",
  system: "debian",
  arch: "x86_64",
}

export interface Option<T extends string> {
  value: T
  label: string
  badge?: string
  /** Draws a line above the option, to start a group. */
  divider?: boolean
}

export const versionOptions: Option<Version>[] = versions.map((value) => ({
  value,
  label: value,
  badge: value === latestVersion ? "Latest" : undefined,
}))
export const methods: Option<Method>[] = [
  { value: "binary", label: "Binary" },
  { value: "docker", label: "Docker" },
]
export const systems: Option<System>[] = [
  { value: "debian", label: "Debian" },
  { value: "ubuntu", label: "Ubuntu" },
  { value: "fedora", label: "Fedora" },
  { value: "arch", label: "Arch Linux" },
  { value: "alpine", label: "Alpine" },
  { value: "linux", label: "Linux (glibc)" },
  { value: "linux-musl", label: "Linux (musl)" },
  { value: "macos", label: "macOS", divider: true },
  { value: "windows", label: "Windows" },
]
export const architectures: Option<Arch>[] = [
  { value: "x86_64", label: "amd64" },
  { value: "aarch64", label: "arm64" },
  { value: "armv7", label: "armv7" },
]

export function osOf(system: System): OS {
  return system === "macos" || system === "windows" ? system : "linux"
}

/** The architectures each combination has a build for. */
export function architecturesFor(method: Method, os: OS): Arch[] {
  if (method === "docker") return ["x86_64", "aarch64"] // images for linux/amd64 and linux/arm64
  return os === "linux" ? ["x86_64", "aarch64", "armv7"] : ["x86_64", "aarch64"]
}

/** The Linux build a system takes: musl on Alpine and for the static build, glibc elsewhere. */
export function libcFor(system: System): Libc {
  return system === "alpine" || system === "linux-musl" ? "musl" : "gnu"
}

/** Moves a choice that has no build (armv7 on macOS, say) to the nearest one that does. */
export function normalize(choice: Choice): Choice {
  const allowed = architecturesFor(choice.method, osOf(choice.system))
  if (allowed.includes(choice.arch)) return choice
  return { ...choice, arch: choice.arch === "armv7" ? "aarch64" : allowed[0] }
}

export interface Platform {
  os: OS
  arch: Arch
  libc?: Libc
  /** The archive name's platform part, as in fastodon-v5.0.0-linux-x86_64.tar.gz. */
  suffix: string
}

export const platforms: Platform[] = [
  { os: "linux", arch: "x86_64", libc: "gnu", suffix: "linux-x86_64" },
  { os: "linux", arch: "aarch64", libc: "gnu", suffix: "linux-aarch64" },
  { os: "linux", arch: "armv7", libc: "gnu", suffix: "linux-armv7" },
  { os: "linux", arch: "x86_64", libc: "musl", suffix: "linux-musl-x86_64" },
  { os: "linux", arch: "aarch64", libc: "musl", suffix: "linux-musl-aarch64" },
  { os: "linux", arch: "armv7", libc: "musl", suffix: "linux-musl-armv7" },
  { os: "macos", arch: "aarch64", suffix: "macos-aarch64" },
  { os: "macos", arch: "x86_64", suffix: "macos-x86_64" },
  { os: "windows", arch: "x86_64", suffix: "windows-x86_64" },
  { os: "windows", arch: "aarch64", suffix: "windows-aarch64" },
]

/** The unpacked directory, which is also the archive's name without its extension. */
export function directoryName(version: string, platform: Platform) {
  return `fastodon-${version}-${platform.suffix}`
}

export function archiveName(version: string, platform: Platform) {
  return `${directoryName(version, platform)}.${platform.os === "windows" ? "zip" : "tar.gz"}`
}

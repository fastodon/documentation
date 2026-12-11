import { github } from "@/lib/config"
import { HomeLink } from "@/components/home-link"
import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared"

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: HomeLink,
      url: "https://fastodon.org",
    },
    githubUrl: github.orgUrl,
    themeSwitch: { enabled: false },
  }
}

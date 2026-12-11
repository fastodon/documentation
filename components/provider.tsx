"use client"
import { RootProvider } from "fumadocs-ui/provider/next"
import type { ReactNode } from "react"
import StaticSearchDialog from "@/components/search"

export function Provider({ children }: { children: ReactNode }) {
  return (
    <RootProvider
      search={{ SearchDialog: StaticSearchDialog }}
      theme={{ forcedTheme: "dark", defaultTheme: "dark", enableSystem: false, hotKey: false }}
    >
      {children}
    </RootProvider>
  )
}

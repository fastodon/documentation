"use client"
import type { ComponentProps } from "react"
import { FastodonLogo } from "@/components/logo"

/** The logo in the menu bar: opens fastodon.org in a new tab. */
export function HomeLink(props: ComponentProps<"a">) {
  return (
    <a {...props} target="_blank" rel="noopener noreferrer">
      {/* The word sits in the top 60% of the logo, so its ink centres 6.44 of its 66.6 units above
          the box's middle. Moving it down by that share centres it by eye, not by box. */}
      <FastodonLogo className="h-7 w-auto translate-y-[9.7%]" />
    </a>
  )
}

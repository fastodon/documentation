import { docsUrl } from "@/lib/config"
import { BrandDefs } from "@/components/logo"
import { DocsLayout } from "fumadocs-ui/layouts/notebook"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Provider } from "@/components/provider"
import { baseOptions } from "@/lib/layout.shared"
import { description, openGraph, title } from "@/lib/metadata"
import { source } from "@/lib/source"
import "./globals.css"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" })
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

export const metadata: Metadata = {
  metadataBase: new URL(docsUrl),
  title: { default: title, template: "%s · Fastodon docs" },
  description,
  applicationName: "Fastodon",
  category: "technology",
  openGraph: { ...openGraph, url: "/", title, description },
  twitter: { card: "summary_large_image", title, description },
}

export const viewport: Viewport = {
  themeColor: "#060008",
  colorScheme: "dark",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  const options = baseOptions()
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <BrandDefs />
        <Provider>
          <DocsLayout
            tree={source.getPageTree()}
            {...options}
            nav={{ ...options.nav, mode: "top" }}
            sidebar={{ collapsible: false }}
          >
            {children}
          </DocsLayout>
        </Provider>
      </body>
    </html>
  )
}

import { defineConfig } from "fumadocs-mdx/config"
import { codeThemes } from "./lib/code-theme"

// Fumadocs reads this file for the MDX in content/.
export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: { themes: codeThemes },
  },
})

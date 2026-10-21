import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

/** Standalone Vite config, no Figma Make dev/hosting plugins. */
export default defineConfig({
  plugins: [react(), tailwindcss()],
})

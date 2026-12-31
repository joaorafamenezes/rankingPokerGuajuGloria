import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],
  test: {
    root: fileURLToPath(new URL(".", import.meta.url)),
    environment: "jsdom",
    globals: true,
    clearMocks: true,
    include: ["src/web/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/web/test/setup.ts"],
  },
});

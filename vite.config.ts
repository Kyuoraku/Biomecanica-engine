import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { servePrototype } from "./build/servePrototype";

export default defineConfig({
  plugins: [react(), servePrototype()],
  test: {
    environment: "jsdom",
    setupFiles: ["tests/setup.ts"],
    include: ["tests/criteria/**/*.test.{ts,tsx}", "tests/meta/**/*.test.{ts,tsx}"],
  },
});

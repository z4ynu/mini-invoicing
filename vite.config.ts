import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  root: "client",
  plugins: [react()],
  server: { port: 5173, proxy: { "/api": "http://localhost:3001" } },
  test: { root: ".", include: ["server/tests/**/*.test.ts"], testTimeout: 20000, hookTimeout: 30000 },
});

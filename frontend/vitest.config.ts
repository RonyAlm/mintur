import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    clearMocks: true,
    // Los tests de UI usan timers reales (debounce + waitFor). Bajo ejecución
    // paralela de muchos archivos jsdom la CPU se satura y el timeout por
    // defecto (5s) produce fallos flaky. 15s da margen sin enmascarar
    // colgados reales.
    testTimeout: 15000,
  },
});

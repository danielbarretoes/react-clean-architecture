import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      {
        find: "@/ui",
        replacement: path.resolve(__dirname, "./src/presentation/components/ui"),
      },
      {
        find: "@/components",
        replacement: path.resolve(__dirname, "./src/presentation/components"),
      },
      {
        find: "@core/lib/utils",
        replacement: path.resolve(__dirname, "./src/core/lib/utils"),
      },
      {
        find: "@core",
        replacement: path.resolve(__dirname, "./src/core"),
      },
      {
        find: "@infra",
        replacement: path.resolve(__dirname, "./src/infrastructure"),
      },
      {
        find: "@app",
        replacement: path.resolve(__dirname, "./src/application"),
      },
      {
        find: "@ui",
        replacement: path.resolve(__dirname, "./src/presentation"),
      },
      {
        find: "@routing",
        replacement: path.resolve(__dirname, "./src/routing"),
      },
      {
        find: "@",
        replacement: path.resolve(__dirname, "./src"),
      },
    ],
  },
});

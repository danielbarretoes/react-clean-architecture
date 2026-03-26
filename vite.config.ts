import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@core": path.resolve(__dirname, "./src/core"),
      "@infra": path.resolve(__dirname, "./src/infrastructure"),
      "@app": path.resolve(__dirname, "./src/application"),
      "@ui": path.resolve(__dirname, "./src/presentation"),
      "@routing": path.resolve(__dirname, "./src/routing"),
    },
  },
});

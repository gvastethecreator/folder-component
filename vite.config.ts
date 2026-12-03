import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: "localhost",
    port: 22777,
    strictPort: true,
  },
  preview: {
    port: 22778,
    strictPort: true,
  },
});

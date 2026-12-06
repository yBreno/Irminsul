import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwind()],
  server: {
    proxy: {
      "/characters": process.env.IRMINSUL_API || "http://localhost:5224",
    },
  },
  build: {
    outDir: "../backend/Irminsul.Api/wwwroot",
    emptyOutDir: true,
  },
});

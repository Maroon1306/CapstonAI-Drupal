import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: "./", // <-- important: make asset paths relative
  plugins: [react(), tailwindcss()],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  build: {
    outDir: resolve(__dirname, "drupal/dist"),
    emptyOutDir: true,
    assetsDir: "", // place assets next to entry files to avoid root paths
    cssCodeSplit: false,
    rollupOptions: {
      input: resolve(__dirname, "src/index.tsx"),
      output: {
        format: "iife",
        entryFileNames: "capston.js",
        assetFileNames: "capston.[ext]",
      },
    },
  },
});

import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        // Keep the heavy Markdown and syntax-highlighting code out of the main bundle
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/react-markdown|remark|rehype|unified|mdast|hast|micromark|highlight\.js|lowlight|vfile|unist/.test(id)) return "markdown";
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return "react";
        },
      },
    },
  },
});

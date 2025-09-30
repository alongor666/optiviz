import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("echarts")) {
              return "echarts";
            }
            if (id.includes("xlsx")) {
              return "xlsx";
            }
            if (id.includes("html2canvas")) {
              return "html2canvas";
            }
            return "vendor";
          }
        },
      },
    },
  },
});

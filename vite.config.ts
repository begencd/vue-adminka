import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import cesium from "vite-plugin-cesium";
import commonjs from "@rollup/plugin-commonjs";

export default defineConfig({
  plugins: [vue(), tailwindcss(), cesium(), commonjs()],
  base: "/",
  publicDir: "public",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    extensions: [".ts", ".js", ".vue"],
  },
  optimizeDeps: {
    include: ["cesium", "mersenne-twister"],
  },
  build: {
    commonjsOptions: {
      include: [/node_modules/],
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["mersenne-twister"],
        },
      },
    },
    assetsInlineLimit: 4096,
    sourcemap: true,
  },
  server: {
    fs: {
      allow: [".", path.resolve(__dirname, "node_modules/cesium/Source")],
    },
    proxy: {
      "/api": {
        target: "http://10.42.0.1:7777/",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      "/media": {
        target: "http://10.42.0.1:7777/",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/media/, "/media"),
      },
    },
  },
});

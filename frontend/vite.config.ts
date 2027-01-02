import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, /api calls go to Django on port 8000.
const apiTarget = process.env.VITE_PROXY_TARGET ?? "http://localhost:8000";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: { "/api": { target: apiTarget, changeOrigin: true } },
  },
});

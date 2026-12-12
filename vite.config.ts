import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// On GitHub Pages the app lives at /mycloth/, locally at /.
export default defineConfig({
  base: process.env.GITHUB_PAGES ? "/mycloth/" : "/",
  plugins: [react()],
  test: { environment: "node" },
});

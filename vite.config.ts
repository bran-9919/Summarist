import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function withTrailingSlash(path: string): string {
  return path.endsWith("/") ? path : `${path}/`;
}

function resolveBase(): string {
  if (process.env.VITE_BASE_PATH) {
    return withTrailingSlash(process.env.VITE_BASE_PATH);
  }

  // Vercel (and local/dev) serve the app from the domain root.
  if (process.env.VERCEL) {
    return "/";
  }

  // GitHub Pages project sites are served from /<repo>/.
  const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1];
  if (repoName) {
    return `/${repoName}/`;
  }

  return "/";
}

export default defineConfig({
  plugins: [react()],
  base: resolveBase(),
});

// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import JavaScriptObfuscator from "javascript-obfuscator";
import type { Plugin } from "vite";

// Scrambles the upload/tune logic in the published build so it cannot be read or copied easily.
const protectClientLogic = (): Plugin => ({
  name: "protect-client-logic",
  apply: "build",
  enforce: "post",
  transform(code, id) {
    if (!id.split("?")[0]?.endsWith("/src/lib/katun-client.ts")) return null;
    const result = JavaScriptObfuscator.obfuscate(code, {
      compact: true,
      stringArray: true,
      stringArrayEncoding: ["base64"],
      stringArrayThreshold: 1,
      identifierNamesGenerator: "hexadecimal",
      numbersToExpressions: true,
      sourceMap: false,
    });
    return { code: result.getObfuscatedCode(), map: null };
  },
});


export default defineConfig({
  nitro: { preset: "vercel" },
  vite: { plugins: [protectClientLogic()], build: { sourcemap: false } },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});

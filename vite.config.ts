import { defineConfig, Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";

function offlineBundle(): Plugin {
  let root: string;
  return {
    name: "sixur-offline-bundle",
    apply: "build",
    configResolved(config) {
      root = config.root;
    },
    writeBundle(options, bundle) {
      const assets = Object.keys(bundle)
        .filter((name) => /\.(js|css)$/.test(name))
        .sort();
      const template = readFileSync(resolve(root, "public/sw.js"), "utf8");
      const fingerprint = createHash("sha256")
        .update(template)
        .update(assets.join("\n"));
      for (const name of ["spy-monument", "sixur-spy", "secret-envelope"]) {
        fingerprint.update(
          readFileSync(resolve(root, `public/art/${name}.webp`)),
        );
      }
      for (const file of [
        "manifest.json",
        "fonts/vazirmatn.woff2",
        "sixur-192.png",
        "sixur-512.png",
        "sixur-maskable-512.png",
        "apple-touch-icon.png",
        "favicon-32.png",
      ]) {
        fingerprint.update(readFileSync(resolve(root, "public", file)));
      }
      const version = fingerprint.digest("hex").slice(0, 12);
      const worker = template
        .replace(
          "// BUILD_ASSETS",
          assets.map((name) => JSON.stringify(`/${name}`) + ",").join("\n    "),
        )
        .replace(
          /const CACHE_NAME = '[^']+';/,
          `const CACHE_NAME = 'sixur-${version}';`,
        );
      writeFileSync(
        resolve(options.dir || resolve(root, "dist"), "sw.js"),
        worker,
      );
    },
  };
}

export default defineConfig({
  build: {
    target: "esnext",
    minify: "esbuild",
    cssMinify: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "framer-motion", "zustand"],
        },
      },
    },
  },
  plugins: [react(), offlineBundle()],
});

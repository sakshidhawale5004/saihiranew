// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { access, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Plugin } from "vite";

const isLovableSandbox =
  process.env["LOVABLE_SANDBOX"] === "1" || Boolean(process.env["DEV_SERVER__PROJECT_PATH"]);
const hasNitroPresetEnv = Boolean(process.env["NITRO_PRESET"] || process.env["SERVER_PRESET"]);
const useStaticHostingerBuild = !isLovableSandbox && !hasNitroPresetEnv;

const HTACCESS_CONTENT = `DirectoryIndex index.html

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\\.html$ - [L]
  RewriteCond %{REQUEST_URI} !^/api/
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
`;

function hostingerHtaccessPlugin(): Plugin {
  let outDir = "dist";
  return {
    name: "hostinger-static-htaccess",
    apply: "build",
    enforce: "post",
    configResolved(config) {
      outDir = config.environments?.["client"]?.build?.outDir ?? config.build?.outDir ?? "dist";
    },
    buildApp: {
      order: "post",
      async handler(builder) {
        const resolvedOutDir = path.resolve(builder.config.root, outDir);
        const indexPath = path.join(resolvedOutDir, "index.html");
        await access(indexPath);
        await writeFile(path.join(resolvedOutDir, ".htaccess"), HTACCESS_CONTENT, "utf8");
      },
    },
  };
}

export default defineConfig(
  useStaticHostingerBuild
    ? {
        nitro: false,
        tanstackStart: {
          server: { entry: "server" },
          prerender: {
            autoStaticPathsDiscovery: false,
            crawlLinks: false,
          },
          spa: {
            enabled: true,
            prerender: {
              outputPath: "/index",
            },
          },
        },
        plugins: [hostingerHtaccessPlugin()],
        vite: {
          define: {
            "import.meta.env.VITE_STATIC_SPA": JSON.stringify("true"),
          },
          build: {
            outDir: "dist",
          },
          environments: {
            client: {
              build: {
                outDir: "dist",
                emptyOutDir: true,
              },
            },
            ssr: {
              build: {
                outDir: ".tanstack/server-build",
                emptyOutDir: true,
              },
            },
          },
        },
      }
    : {
        tanstackStart: {
          // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
          // nitro/vite builds from this
          server: { entry: "server" },
        },
      },
);

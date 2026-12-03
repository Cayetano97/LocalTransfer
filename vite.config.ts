import fs from 'node:fs';
import {defineConfig, type Plugin} from 'vite';

// LAN sharing is enabled via the `lan` script (certificate + `vite --host`).
// When `.certs/` exists we serve HTTPS: large-file receiving needs OPFS / File
// System Access, which browsers only expose in secure contexts. Localhost
// development keeps working over plain HTTP with `npm run dev`.
const keyPath = '.certs/key.pem';
const certPath = '.certs/cert.pem';
const https =
  fs.existsSync(keyPath) && fs.existsSync(certPath)
    ? {key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath)}
    : undefined;

/**
 * Vite preview serves every file with `Cache-Control: no-cache`, including the
 * content-hashed bundles in /assets. Those never change, so a repeat visit pays
 * one revalidation round-trip per asset. Marking them immutable removes those
 * requests entirely; the HTML shell keeps revalidating so deploys are picked up.
 */
function immutableAssets(): Plugin {
  return {
    name: 'localtransfer:immutable-assets',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split('?')[0];
        res.setHeader(
          'Cache-Control',
          path.startsWith('/assets/')
            ? 'public, max-age=31536000, immutable'
            : 'no-cache'
        );
        next();
      });
    }
  };
}

export default defineConfig({
  plugins: [immutableAssets()],
  server: {
    port: 5173,
    https
  },
  preview: {
    port: 4173,
    https
  }
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In dev, serve the /api serverless functions from the Vite server so the
// whole app (frontend + scraper) runs with a single `npm run dev`.
const devApi = () => ({
  name: 'dev-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const m = req.url.match(/^\/api\/(scrape|img)(\?|$)/);
      if (!m) return next();
      const mod = await server.ssrLoadModule(`/api/${m[1]}.js`);
      mod.default(req, res);
    });
  },
});

export default defineConfig({
  plugins: [react(), devApi()],
  base: './',
});

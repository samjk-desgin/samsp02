import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = Number(process.env.PORT) || 8080;
const rootDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(rootDir, 'dist');

app.disable('x-powered-by');

app.get('/healthz', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

// Only the public Supabase URL and publishable/anon key are exposed here.
// Never return service-role or secret keys to the browser.
app.get('/api/public-config', (_request, response) => {
  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
  const supabasePublishableKey =
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    '';

  response.setHeader('Cache-Control', 'no-store');
  response.status(200).json({ supabaseUrl, supabasePublishableKey });
});

app.use(express.static(distDir, { index: false, maxAge: '1h' }));

// SPA fallback: React Router-style paths should resolve to the app shell.
app.use((_request, response) => {
  response.sendFile(path.join(distDir, 'index.html'), (error) => {
    if (error) response.status(404).send('SOCIVA build not found. Run npm run build first.');
  });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`SOCIVA server listening on port ${port}`);
});

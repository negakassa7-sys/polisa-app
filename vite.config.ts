import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    headers: {
      'X-Frame-Options': 'SAMEORIGIN',
      'X-Content-Type-Options': 'nosniff',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Content-Security-Policy': "default-src 'self' https://*.bolt.new; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.bolt.new; style-src 'self' 'unsafe-inline' https://*.bolt.new; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://mpbqhnbrlzjlosqinofp.supabase.co https://api.anthropic.com https://*.bolt.new; frame-ancestors 'self' https://*.bolt.new;",
    },
  },
});

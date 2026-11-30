import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { Buffer } from 'node:buffer';
import fs from 'fs';
import path from 'path';
import process from 'node:process';
import {defineConfig, loadEnv} from 'vite';
import adminHandler, { type AdminApiRequest, type AdminApiResponse } from './api/admin.ts';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const appUrl = (env.APP_URL || '').replace(/\/$/, '');
  const appImageUrl = appUrl
    ? `${appUrl}/dofdaa-splash.png`
    : '/dofdaa-splash.png';

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'dofdaa-admin-api-dev',
        configureServer(server) {
          for (const key of ['ADMIN_USERNAME', 'ADMIN_PASSWORD', 'ADMIN_SESSION_SECRET', 'VITE_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']) {
            if (env[key]) process.env[key] = env[key];
          }

          server.middlewares.use('/api/admin', (request, response, next) => {
            const method = request.method || 'GET';
            const invoke = (body?: unknown) => {
              const apiRequest: AdminApiRequest = {
                method,
                headers: request.headers as AdminApiRequest['headers'],
                body,
              };
              const apiResponse: AdminApiResponse = {
                setHeader: (name, value) => response.setHeader(name, value),
                status(code) {
                  response.statusCode = code;
                  return this;
                },
                json(payload) {
                  response.end(JSON.stringify(payload));
                },
              };
              void adminHandler(apiRequest, apiResponse).catch(next);
            };

            if (method !== 'POST' && method !== 'PUT') {
              invoke();
              return;
            }

            const bodyLimit = method === 'PUT' ? 4 * 1024 * 1024 : 4096;
            const chunks: Buffer[] = [];
            let size = 0;
            let tooLarge = false;
            request.on('data', (chunk: Buffer | string) => {
              const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
              size += buffer.length;
              if (size > bodyLimit) {
                tooLarge = true;
                return;
              }
              chunks.push(buffer);
            });
            request.on('end', () => {
              if (tooLarge) {
                response.statusCode = 413;
                response.setHeader('Content-Type', 'application/json; charset=utf-8');
                response.end(JSON.stringify({ error: 'بيانات الطلب أكبر من المسموح.' }));
                return;
              }
              let body: unknown;
              try {
                body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
              } catch {
                response.statusCode = 400;
                response.setHeader('Content-Type', 'application/json; charset=utf-8');
                response.end(JSON.stringify({ error: 'بيانات تسجيل الدخول غير صالحة.' }));
                return;
              }
              invoke(body);
            });
            request.on('error', (error: Error) => {
              next(error);
            });
          });
        },
      },
      {
        name: 'dofdaa-social-brand-meta',
        transformIndexHtml(html: string): string {
          const output = html
            .replaceAll('{{APP_URL}}', appUrl)
            .replaceAll('{{APP_IMAGE_URL}}', appImageUrl);
          return appUrl
            ? output
            : output.replace(
                /<meta property="og:url" content="" \/>\n/,
                ''
              );
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

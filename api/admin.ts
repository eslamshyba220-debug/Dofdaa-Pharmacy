import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import process from 'node:process';
import { handleCatalog } from '../supabase/catalog-data.ts';

export type AdminApiRequest = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
};

export type AdminApiResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): AdminApiResponse;
  json(body: unknown): void;
};

const COOKIE_NAME = 'dofdaa_admin_session';
const SESSION_DURATION_SECONDS = 8 * 60 * 60;
const secureCookie =
  process.env.VERCEL === '1' || process.env.NODE_ENV === 'production' ? '; Secure' : '';

const sign = (value: string, secret: string) =>
  createHmac('sha256', secret).update(value).digest('base64url');

const matchesSecret = (provided: unknown, expected: string) => {
  if (typeof provided !== 'string') return false;
  const providedHash = createHash('sha256').update(provided).digest();
  const expectedHash = createHash('sha256').update(expected).digest();
  return timingSafeEqual(providedHash, expectedHash);
};

const readCookie = (header: string | string[] | undefined) => {
  const cookies = Array.isArray(header) ? header.join(';') : header || '';
  const item = cookies
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${COOKIE_NAME}=`));
  return item?.slice(COOKIE_NAME.length + 1);
};

const validSession = (cookie: string | undefined, secret: string) => {
  if (!cookie) return false;
  const [payload, signature] = cookie.split('.');
  if (!payload || !signature) return false;

  const expected = sign(payload, secret);
  const actualBytes = Buffer.from(signature);
  const expectedBytes = Buffer.from(expected);
  if (
    actualBytes.length !== expectedBytes.length ||
    !timingSafeEqual(actualBytes, expectedBytes)
  ) {
    return false;
  }

  try {
    const session = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as { expiresAt?: number };
    return typeof session.expiresAt === 'number' && session.expiresAt > Date.now();
  } catch {
    return false;
  }
};

const setSessionCookie = (response: AdminApiResponse, value: string) => {
  response.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${value}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=${SESSION_DURATION_SECONDS}${secureCookie}`
  );
};

export default async function handler(request: AdminApiRequest, response: AdminApiResponse) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Content-Type', 'application/json; charset=utf-8');

  const catalogMode = request.headers['x-dofdaa-catalog'];
  if (request.method === 'GET' && catalogMode === 'public') {
    return handleCatalog(request, response, true);
  }

  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;

  if (!username || !password || !sessionSecret) {
    return response.status(503).json({ error: 'بيانات دخول لوحة التحكم غير مضبوطة على الخادم.' });
  }

  if (request.method === 'PUT' || (request.method === 'GET' && catalogMode === 'admin')) {
    if (!validSession(readCookie(request.headers.cookie), sessionSecret)) {
      return response.status(401).json({ error: 'سجّل الدخول إلى لوحة التحكم مرة أخرى.' });
    }
    if (request.method === 'PUT' && !/^application\/json(?:;|$)/i.test(String(request.headers['content-type']))) {
      return response.status(415).json({ error: 'صيغة الطلب غير مدعومة.' });
    }
    return handleCatalog(request, response, false);
  }

  if (request.method === 'GET') {
    return response
      .status(200)
      .json({ authenticated: validSession(readCookie(request.headers.cookie), sessionSecret) });
  }

  if (request.method === 'POST') {
    const body =
      typeof request.body === 'object' && request.body !== null
        ? (request.body as { username?: unknown; password?: unknown })
        : {};
    if (
      !matchesSecret(body.username, username) ||
      !matchesSecret(body.password, password)
    ) {
      return response.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' });
    }

    const payload = Buffer.from(
      JSON.stringify({ expiresAt: Date.now() + SESSION_DURATION_SECONDS * 1000 })
    ).toString('base64url');
    const token = `${payload}.${sign(payload, sessionSecret)}`;
    setSessionCookie(response, token);
    return response.status(200).json({ authenticated: true });
  }

  if (request.method === 'DELETE') {
    response.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=0${secureCookie}`
    );
    return response.status(200).json({ authenticated: false });
  }

  response.setHeader('Allow', 'GET, POST, PUT, DELETE');
  return response.status(405).json({ error: 'الطريقة غير مدعومة.' });
}

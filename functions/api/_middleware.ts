import { parseCookie, SESSION_COOKIE, verifySession } from './_lib/auth';
import { getSessionSecret, json, type Env } from './_lib/db';

const PUBLIC_PATHS = new Set(['/api/login', '/api/logout']);

export const onRequest: PagesFunction<Env> = async (context) => {
  const url = new URL(context.request.url);
  if (PUBLIC_PATHS.has(url.pathname)) {
    return context.next();
  }

  const secret = getSessionSecret(context.env);
  if (!secret) {
    return json({ error: 'Server authentication not configured' }, 503);
  }

  const token = parseCookie(context.request.headers.get('Cookie'), SESSION_COOKIE);
  if (!token || !(await verifySession(secret, token))) {
    return json({ error: 'Unauthorized' }, 401);
  }

  return context.next();
};

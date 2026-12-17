import { SESSION_TTL_MS, sessionCookieHeader, signSession, verifyPassword } from './_lib/auth';
import { getSessionSecret, json, type Env } from './_lib/db';
import { parseJsonObject } from './_lib/validate';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const configured = env.KEEP_PASSWORD;
  if (!configured) {
    return json({ error: 'KEEP_PASSWORD secret is not configured' }, 503);
  }

  let body: Record<string, unknown> | null;
  try {
    body = parseJsonObject(await request.json());
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const password = typeof body?.password === 'string' ? body.password : '';
  if (!password || !(await verifyPassword(password, configured))) {
    return json({ error: 'รหัสผ่านไม่ถูกต้อง' }, 401);
  }

  const secret = getSessionSecret(env);
  const token = await signSession(secret, Date.now() + SESSION_TTL_MS);
  const isHttps = new URL(request.url).protocol === 'https:';

  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookieHeader(token, isHttps) });
};

import { SESSION_TTL_MS, sessionCookieHeader, signSession } from './_lib/auth';
import { getSessionSecret, json, type Env } from './_lib/db';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const configured = env.KEEP_PASSWORD;
  if (!configured) {
    return json({ error: 'KEEP_PASSWORD secret is not configured' }, 503);
  }

  let body: { password?: string };
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  if (!body.password || body.password !== configured) {
    return json({ error: 'รหัสผ่านไม่ถูกต้อง' }, 401);
  }

  const secret = getSessionSecret(env);
  const token = await signSession(secret, Date.now() + SESSION_TTL_MS);
  const isHttps = new URL(request.url).protocol === 'https:';

  return json(
    { ok: true },
    200,
    { 'Set-Cookie': sessionCookieHeader(token, isHttps) },
  );
};

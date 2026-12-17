import { clearCookieHeader } from './_lib/auth';
import { json, type Env } from './_lib/db';

export const onRequestPost: PagesFunction<Env> = async ({ request }) => {
  const isHttps = new URL(request.url).protocol === 'https:';
  return json(
    { ok: true },
    200,
    { 'Set-Cookie': clearCookieHeader(isHttps) },
  );
};

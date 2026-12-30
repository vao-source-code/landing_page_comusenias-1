/**
 * Cloudflare Pages Middleware para Comuseñas
 *
 * Se despliega automáticamente junto con el sitio estático en Cloudflare Pages:
 * 1. Redirección canónica 301: www.xn--comuseas-i3a.com.ar -> xn--comuseas-i3a.com.ar
 * 2. Negociación de contenido Markdown (`Accept: text/markdown` -> `Content-Type: text/markdown` + `Vary: Accept`)
 * 3. HTTP 404 real para rutas inexistentes (HTML vía src/404.html o Markdown si el agente pide `text/markdown`)
 * 4. Headers de seguridad + `Vary: Accept` en todas las respuestas HTML
 */

const CANONICAL_HOST = 'xn--comuseas-i3a.com.ar';
const WWW_HOST = `www.${CANONICAL_HOST}`;

const KNOWN_ROUTES = new Set([
  '/',
  '/ios',
  '/abecedario-lengua-de-senas-argentina',
  '/mejores-apps-aprender-lengua-de-senas-argentina',
  '/especialistas-y-familias',
  '/sobre-nosotros-unlam',
  '/about',
  '/contacto',
  '/contact',
  '/ayudanos',
  '/privacidad',
  '/privacy',
  '/terminos',
  '/links'
]);

const STATIC_PREFIXES = ['/assets/', '/loaderio-'];
const STATIC_FILES = new Set([
  '/robots.txt',
  '/sitemap.xml',
  '/llms.txt',
  '/llms-full.txt',
  '/ads.txt',
  '/favicon.ico',
  '/404.html'
]);

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
};

function applySecurityHeaders(headers) {
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(key)) {
      headers.set(key, value);
    }
  }
  return headers;
}

function normalizePath(pathname) {
  if (pathname === '/') return '/';
  return pathname.replace(/\/+$/, '');
}

function isStaticAsset(pathname) {
  if (STATIC_FILES.has(pathname)) return true;
  if (STATIC_PREFIXES.some(prefix => pathname.startsWith(prefix))) return true;
  return /\.[a-z0-9]{2,6}$/i.test(pathname);
}

function wantsMarkdown(request) {
  const accept = (request.headers.get('Accept') || '').toLowerCase();
  return accept.includes('text/markdown');
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);

  // 1. Canonical 301 redirect: www -> apex
  if (url.hostname === WWW_HOST) {
    const targetUrl = new URL(request.url);
    targetUrl.hostname = CANONICAL_HOST;
    targetUrl.protocol = 'https:';
    return Response.redirect(targetUrl.toString(), 301);
  }

  const normalizedPath = normalizePath(url.pathname);

  // 2. Static assets pass directly to Pages static asset handler
  if (isStaticAsset(normalizedPath)) {
    return next();
  }

  const mdRequested = wantsMarkdown(request);

  // 3. Markdown content negotiation (`Accept: text/markdown`)
  if (mdRequested) {
    if (!KNOWN_ROUTES.has(normalizedPath)) {
      const md404 = [
        '# 404 — Página no encontrada (Comuseñas)',
        '',
        `La ruta solicitada (\`${url.pathname}\`) no existe en Comuseñas.`,
        '',
        '## Recursos disponibles para agentes y usuarios',
        `- Contexto LLM: https://${CANONICAL_HOST}/llms.txt`,
        `- Base completa: https://${CANONICAL_HOST}/llms-full.txt`,
        `- Mapa del sitio: https://${CANONICAL_HOST}/sitemap.xml`,
        `- Inicio: https://${CANONICAL_HOST}/`
      ].join('\n');

      return new Response(md404, {
        status: 404,
        headers: applySecurityHeaders(new Headers({
          'Content-Type': 'text/markdown; charset=utf-8',
          'Vary': 'Accept',
          'Cache-Control': 'no-cache'
        }))
      });
    }

    const mdSource = normalizedPath === '/' ? '/llms.txt' : '/llms-full.txt';
    const assetUrl = new URL(mdSource, url.origin);
    const mdRes = env?.ASSETS
      ? await env.ASSETS.fetch(assetUrl)
      : await fetch(assetUrl.toString());
    const mdText = await mdRes.text();

    return new Response(mdText, {
      status: 200,
      headers: applySecurityHeaders(new Headers({
        'Content-Type': 'text/markdown; charset=utf-8',
        'Vary': 'Accept',
        'Cache-Control': 'public, max-age=3600'
      }))
    });
  }

  // 4. Normal HTML request -> serve prerendered route directly with HTTP 200 (avoiding 308 trailing-slash redirect)
  let response;
  if (KNOWN_ROUTES.has(normalizedPath) && normalizedPath !== '/' && env?.ASSETS) {
    response = await env.ASSETS.fetch(new URL(`${normalizedPath}/`, url.origin));
  } else {
    response = await next();
  }
  const headers = applySecurityHeaders(new Headers(response.headers));
  const existingVary = headers.get('Vary');
  if (!existingVary) {
    headers.set('Vary', 'Accept');
  } else if (!existingVary.toLowerCase().includes('accept')) {
    headers.set('Vary', `${existingVary}, Accept`);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

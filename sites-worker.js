// Worker for the Freebuff Sites copy of the Aperture site.
// It serves the static files in dist/ and adds the rules that lived in
// _redirects and _headers (Cloudflare Pages files that Workers assets ignore):
// clean URLs (no trailing slash), security headers, cache rules and a custom 404.

const REDIRECTS = [
  [/^\/paths\/?$/, () => '/pathways'],
  [/^\/concepts\/?$/, () => '/guides'],
  [/^\/concepts\/([^/]+?)\/?$/, (m) => '/guides?project=advanced-' + m[1]],
  [/^\/challenges\/?$/, () => '/camps'],
  [/^\/challenges\/([^/]+?)\/?$/, (m) => '/camps?project=' + m[1]],
];

// Paths that must never be served from the static files.
const BLOCKED = /^\/(?:_headers|_redirects|freebuff-site\.json|sites-worker\.js)$/;

// Folders whose files can be cached for 7 days.
const PAGE_CACHE = /^\/(?:icons|logos|images)\//;

const REDIRECT_STATUS = new Set([301, 302, 307, 308]);

function securityHeaders(extra) {
  const headers = new Headers({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
  });
  if (extra) {
    for (const [name, value] of Object.entries(extra)) headers.set(name, value);
  }
  return headers;
}

function redirectTo(location, status = 301) {
  return new Response(null, {
    status,
    headers: securityHeaders({ Location: location }),
  });
}

function plainNotFound() {
  return new Response('Not found', {
    status: 404,
    headers: securityHeaders({
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    }),
  });
}

async function withHeaders(res, pathname) {
  const headers = new Headers(res.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'no-referrer');

  // Cache static images, but never cache a missing file for 7 days.
  if (res.status < 400 && PAGE_CACHE.test(pathname)) {
    headers.set('Cache-Control', 'public, max-age=604800');
  }

  // /api/* files are stored as .html files with a JSON body. Serve them as JSON.
  if (res.ok && pathname.startsWith('/api/')) {
    const type = headers.get('Content-Type') || '';
    if (type.includes('text/html')) {
      try {
        const text = await res.clone().text();
        if (/^\s*[[{]/.test(text)) headers.set('Content-Type', 'application/json; charset=utf-8');
      } catch {
        /* keep the stored type if the body cannot be read */
      }
    }
  }

  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

async function notFoundPage(request, env, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return plainNotFound();
  const accept = (request.headers.get('Accept') || '').toLowerCase();
  const wantsHtml = accept === '' || accept.includes('text/html') || accept.includes('*/*');
  if (!wantsHtml) return plainNotFound();

  try {
    let page = await env.ASSETS.fetch(new Request(new URL('/404.html', url).toString(), { method: 'GET' }));
    // Workers assets redirect /404.html to /404. Follow that one same-origin hop.
    if (REDIRECT_STATUS.has(page.status)) {
      const loc = page.headers.get('Location');
      if (loc) {
        const target = new URL(loc, url);
        if (target.origin === url.origin) {
          page = await env.ASSETS.fetch(new Request(target.toString(), { method: 'GET' }));
        }
      }
    }
    if (page.ok) {
      const headers = securityHeaders({
        'Content-Type': page.headers.get('Content-Type') || 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      return new Response(request.method === 'HEAD' ? null : page.body, {
        status: 404,
        statusText: 'Not Found',
        headers,
      });
    }
  } catch {
    /* fall back to the plain 404 below */
  }

  return new Response('Not found', {
    status: 404,
    headers: securityHeaders({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    }),
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;
    const isRead = method === 'GET' || method === 'HEAD';

    if (BLOCKED.test(pathname)) {
      return plainNotFound();
    }

    for (const [pattern, target] of REDIRECTS) {
      const match = pathname.match(pattern);
      if (match) {
        return redirectTo(new URL(target(match), url).toString(), 301);
      }
    }

    // Pages use root-relative asset paths in some folders, so a trailing slash
    // breaks their CSS and scripts (for example /camps/ asks for /camps/aperture-app.css).
    // When /x/ names a page folder, send it to the clean URL /x with a 301.
    if (isRead && pathname !== '/' && pathname.endsWith('/')) {
      const clean = pathname.replace(/\/+$/, '');
      if (clean) {
        const cleanUrl = new URL(url);
        cleanUrl.pathname = clean;
        const probe = await env.ASSETS.fetch(
          new Request(cleanUrl.toString(), { method: 'GET', headers: request.headers })
        );
        let isPage = probe.status === 200;
        if (!isPage && REDIRECT_STATUS.has(probe.status)) {
          const loc = probe.headers.get('Location');
          if (loc) {
            const target = new URL(loc, url);
            isPage =
              target.origin === url.origin &&
              target.pathname === pathname &&
              (target.search === url.search || target.search === '');
          }
        }
        if (isPage) return redirectTo(cleanUrl.toString(), 301);
      }
    }

    let res = await env.ASSETS.fetch(request);

    // Workers assets redirect /find to /find/ (307). On Cloudflare Pages the page
    // answered at /find directly. Follow that redirect inside the worker so the
    // address stays the same and fetch calls with redirect:'error' still work.
    if (isRead && REDIRECT_STATUS.has(res.status)) {
      const loc = res.headers.get('Location');
      if (loc) {
        const target = new URL(loc, url);
        if (target.origin === url.origin && target.pathname === pathname + '/' && target.search === url.search) {
          res = await env.ASSETS.fetch(new Request(target.toString(), { method, headers: request.headers }));
        }
      }
    }

    if (res.status === 404) {
      return isRead ? notFoundPage(request, env, url) : plainNotFound();
    }

    return withHeaders(res, pathname);
  },
};

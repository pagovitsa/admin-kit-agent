// A tiny HTTP server with one page per situation the checker must tell apart.
import { createServer } from 'node:http';

const page = (body, head = '') =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fixture</title>${head}</head><body style="margin:0;background:#fff;color:#111"><main><h1>Fixture</h1>${body}</main></body></html>`;

const PAGES = {
  '/ok': [200, page('<p>All good.</p>')],
  '/missing': [404, page('<p>Not found.</p>')],
  '/boom': [500, page('<p>Server error.</p>')],
  '/throws': [200, page('<p>Throws.</p><script>throw new Error("fixture boom")</script>')],
  '/hydration': [
    200,
    page('<p>Hydration.</p><script>throw new Error("Minified React error #418; visit https://react.dev/errors/418?args[]=text for the full message")</script>'),
  ],
  // image-alt (wcag2a) and button-name (wcag2a)
  '/axe': [200, page('<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="10" height="10"><button></button>')],
  // autocomplete-valid is tagged wcag21aa; avoid-inline-spacing… keep one rule that only wcag21a carries:
  // label-content-name-mismatch (wcag25 3, tag wcag21a): visible text is not part of the accessible name.
  '/wcag21a': [200, page('<button aria-label="Close">Search pages</button>')],
  '/wide': [200, page('<div style="width:3000px;height:20px;background:#ccc">wide</div>')],
  // Overflow that cannot be reached: must NOT be reported as horizontal scroll.
  '/clipped': [200, page('<div style="width:3000px;height:20px">wide</div>', '<style>html,body{overflow-x:clip}</style>')],
  '/console': [200, page('<p>Console.</p><script>console.error("fixture console error")</script>')],
  '/subresource': [200, page('<img alt="x" width="1" height="1" src="/nope.png">')],
  '/themed': [
    200,
    page(
      '<p>Themed.</p>',
      `<script>try{if(localStorage.getItem('theme')==='dark')document.documentElement.classList.add('dark')}catch{}</script>
       <style>html.dark body{background:#111 !important;color:#eee !important}</style>`,
    ),
  ],
};

export function startFixture() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/redirect') {
      res.writeHead(302, { location: '/ok' }).end();
      return;
    }
    if (url.pathname === '/redirect-missing') {
      res.writeHead(302, { location: '/missing' }).end();
      return;
    }
    if (url.pathname === '/favicon.ico') {
      res.writeHead(204).end();
      return;
    }
    const hit = PAGES[url.pathname];
    if (!hit) {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('nope');
      return;
    }
    res.writeHead(hit[0], { 'content-type': 'text/html; charset=utf-8' }).end(hit[1]);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ origin: `http://127.0.0.1:${port}`, port, close: () => new Promise((r) => server.close(r)) });
    });
  });
}

// A port nothing listens on: open one, note it, close it.
export async function closedPort() {
  const fixture = await startFixture();
  await fixture.close();
  return fixture.port;
}

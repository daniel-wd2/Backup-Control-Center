const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');

const port = Number(process.env.PORT || 4200);
const backendOrigin = process.env.BACKEND_ORIGIN || 'http://127.0.0.1:3000';
const distDir = path.join(__dirname, 'dist', 'frontend', 'browser');

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function sendError(response, statusCode, message) {
  response.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(message);
}

async function serveStatic(requestPath, response) {
  const normalizedPath = requestPath === '/' ? '/index.html' : requestPath;
  const filePath = path.join(distDir, normalizedPath);
  const safePath = path.normalize(filePath);

  if (!safePath.startsWith(distDir)) {
    sendError(response, 403, 'Forbidden');
    return;
  }

  let finalPath = safePath;
  try {
    const stat = await fsp.stat(finalPath);
    if (stat.isDirectory()) {
      finalPath = path.join(finalPath, 'index.html');
    }
  } catch {
    finalPath = path.join(distDir, 'index.html');
  }

  try {
    const extension = path.extname(finalPath).toLowerCase();
    const contentType = mimeTypes[extension] || 'application/octet-stream';
    response.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(finalPath).pipe(response);
  } catch {
    sendError(response, 404, 'Not found');
  }
}

async function proxyRequest(request, response) {
  const proxiedPath = request.url.replace(/^\/backend-api/, '') || '/';
  const targetUrl = new URL(proxiedPath, backendOrigin);
  const body =
    request.method === 'GET' || request.method === 'HEAD'
      ? undefined
      : await new Promise((resolve, reject) => {
          const chunks = [];
          request.on('data', (chunk) => chunks.push(chunk));
          request.on('end', () => resolve(Buffer.concat(chunks)));
          request.on('error', reject);
        });

  const backendResponse = await fetch(targetUrl, {
    method: request.method,
    headers: Object.fromEntries(
      Object.entries(request.headers).filter(([header]) => !['host', 'connection', 'content-length'].includes(header)),
    ),
    body,
  });

  const headers = {};
  backendResponse.headers.forEach((value, key) => {
    if (key.toLowerCase() !== 'content-encoding') {
      headers[key] = value;
    }
  });

  response.writeHead(backendResponse.status, headers);

  if (backendResponse.body) {
    const arrayBuffer = await backendResponse.arrayBuffer();
    response.end(Buffer.from(arrayBuffer));
    return;
  }

  response.end();
}

const server = http.createServer(async (request, response) => {
  try {
    if (!request.url) {
      sendError(response, 400, 'Bad request');
      return;
    }

    if (request.url.startsWith('/backend-api')) {
      await proxyRequest(request, response);
      return;
    }

    await serveStatic(new URL(request.url, `http://${request.headers.host || 'localhost'}`).pathname, response);
  } catch (error) {
    sendError(response, 502, error instanceof Error ? error.message : 'Proxy error');
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Public frontend server listening on http://0.0.0.0:${port}`);
});

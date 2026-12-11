import { createServer } from 'node:http';
import { readFile, stat, mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { resolve, join, dirname, extname, sep } from 'node:path';
import { spawn } from 'node:child_process';
import { EventEmitter, once } from 'node:events';

export async function openBrowser() {
  const root = resolve('_site');
  const types = {
    '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
    '.mp4': 'video/mp4',
    '.png': 'image/png', '.gif': 'image/gif', '.svg': 'image/svg+xml',
    '.webp': 'image/webp', '.woff2': 'font/woff2'
  };
  const server = createServer(async (request, response) => {
    try {
      let path = resolve(root, '.' + decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
      if (path !== root && !path.startsWith(root + sep)) {
        response.writeHead(403).end();
        return;
      }
      if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
      const body = await readFile(path);
      const headers = { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Content-Length': body.length };
      if (extname(path) === '.mp4') {
        headers['Accept-Ranges'] = 'bytes';
        if (request.method === 'GET' && request.headers.range) {
          const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
          let start = Number(range?.[1] || 0);
          let end = Math.min(Number(range?.[2] || body.length - 1), body.length - 1);
          if (range && !range[1] && range[2]) {
            start = Math.max(0, body.length - Number(range[2]));
            end = body.length - 1;
          }
          if (!range || (!range[1] && !range[2]) || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= body.length || end < start) {
            response.writeHead(416, { ...headers, 'Content-Range': `bytes */${body.length}`, 'Content-Length': 0 }).end();
            return;
          }
          response.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${body.length}`, 'Content-Length': end - start + 1 });
          response.end(body.subarray(start, end + 1));
          return;
        }
      }
      response.writeHead(200, headers);
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch {
      response.writeHead(404).end('Not found');
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  const profile = await mkdtemp('/tmp/opencode/nosia-browser-');
  const chrome = spawn(process.env.CHROMIUM_BIN || '/usr/bin/chromium', [
    '--headless', '--no-sandbox', '--disable-dev-shm-usage',
    '--no-first-run', '--disable-background-networking',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  let socket;
  try {
    const endpoint = await new Promise((resolveEndpoint, reject) => {
      let output = '';
      const timer = setTimeout(() => reject(new Error('Chromium startup timed out')), 10000);
      chrome.once('error', error => { clearTimeout(timer); reject(error); });
      chrome.once('exit', code => { clearTimeout(timer); reject(new Error(`Chromium exited: ${code}\n${output}`)); });
      chrome.stderr.on('data', chunk => {
        output += chunk;
        const match = output.match(/DevTools listening on (ws:\/\/\S+)/);
        if (match) { clearTimeout(timer); resolveEndpoint(match[1]); }
      });
    });
    socket = new WebSocket(endpoint);
    await once(socket, 'open', { signal: AbortSignal.timeout(10000) });
    let id = 0;
    const pending = new Map();
    const events = new EventEmitter();
    socket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const entry = pending.get(message.id);
        if (!entry) return;
        clearTimeout(entry.timer);
        pending.delete(message.id);
        if (message.error) entry.reject(new Error(JSON.stringify(message.error)));
        else entry.resolve(message.result);
      } else if (message.method) events.emit(message.method, message.params);
    });
    function send(method, params = {}, sessionId) {
      return new Promise((resolveResult, reject) => {
        const requestId = ++id;
        const timer = setTimeout(() => {
          pending.delete(requestId);
          reject(new Error(`CDP timeout: ${method}`));
        }, 10000);
        pending.set(requestId, { resolve: resolveResult, reject, timer });
        socket.send(JSON.stringify({ id: requestId, method, params, sessionId }));
      });
    }
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const cdp = (method, params) => send(method, params, sessionId);
    await cdp('Page.enable');
    await cdp('Runtime.enable');
    await cdp('Network.enable');
    await cdp('Network.setBlockedURLs', { urls: ['https://*'] });
    async function evaluate(expression) {
      const result = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
      return result.result.value;
    }
    return {
      origin,
      cdp,
      observeRequests(listener) {
        const handler = event => listener(event.request.url);
        events.on('Network.requestWillBeSent', handler);
        return () => events.off('Network.requestWillBeSent', handler);
      },
      evaluate,
      async waitFor(expression, { timeout = 5000, interval = 50 } = {}) {
        const deadline = Date.now() + timeout;
        for (;;) {
          const value = await evaluate(expression);
          if (value) return value;
          if (Date.now() >= deadline) throw new Error(`waitFor timed out: ${expression}`);
          await new Promise(resolveWait => setTimeout(resolveWait, interval));
        }
      },
      async visit(path = '/', options = {}) {
        // Read before clearing storage: Storage.clearDataForOrigin also empties sessionStorage.
        const motion = options.keepMotion ? await evaluate("(() => { try { return sessionStorage.getItem('nosia-motion'); } catch (error) { return null; } })()") : null;
        await cdp('Emulation.setScriptExecutionDisabled', { value: options.javascript === false });
        await cdp('Emulation.setDeviceMetricsOverride', {
          width: options.width || 1280, height: options.height || 900,
          deviceScaleFactor: 1, mobile: false
        });
        await cdp('Emulation.setEmulatedMedia', { features: [
          { name: 'prefers-color-scheme', value: options.theme || 'light' },
          { name: 'prefers-reduced-motion', value: options.reduced ? 'reduce' : 'no-preference' }
        ] });
        await cdp('Storage.clearDataForOrigin', { origin, storageTypes: 'local_storage' });
        // Each visit starts with animations playing, unless a test checks that a pause persists.
        // Page.navigate starts a fresh sessionStorage, unlike a same-tab link: keepMotion carries the choice over.
        const sources = [];
        if (options.keepMotion) {
          if (motion) sources.push(`try { sessionStorage.setItem('nosia-motion', ${JSON.stringify(motion)}); } catch (error) {}`);
        } else {
          sources.push("try { sessionStorage.removeItem('nosia-motion'); } catch (error) {}");
        }
        if (options.webgl === false) sources.push("HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, { apply(target, self, args) { return /webgl/i.test(String(args[0])) ? null : Reflect.apply(target, self, args); } });");
        const injected = [];
        for (const source of sources) injected.push(await cdp('Page.addScriptToEvaluateOnNewDocument', { source }));
        try {
          // Local UI initialization must not wait for third-party media or analytics.
          const loaded = once(events, 'Page.domContentEventFired', { signal: AbortSignal.timeout(10000) });
          await cdp('Page.navigate', { url: origin + path });
          await loaded;
        } finally {
          for (const { identifier } of injected) await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
        }
      },
      async screenshot(path) {
        const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
        await mkdir(dirname(path), { recursive: true });
        await writeFile(path, Buffer.from(data, 'base64'));
      },
      async close() {
        if (chrome.exitCode === null) {
          const exited = once(chrome, 'exit');
          await send('Browser.close');
          await exited;
        }
        socket.close();
        await new Promise(resolveClose => server.close(resolveClose));
        await rm(profile, { recursive: true, force: true });
      }
    };
  } catch (error) {
    socket?.close();
    chrome.kill();
    server.close();
    throw error;
  }
}

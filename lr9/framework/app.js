const http = require('http');
const url = require('url');

function compilePath(path) {
  const segments = path.split('/').filter(Boolean);
  const keys = [];

  const pattern = segments
    .map((segment) => {
      if (segment.startsWith(':')) {
        keys.push(segment.slice(1));
        return '([^/]+)';
      }
      return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');

  const regex = new RegExp(`^/${pattern}$`);
  return { regex, keys };
}

function createApp() {
  const routes = {
    GET: [],
    POST: [],
    PUT: [],
    PATCH: [],
    DELETE: [],
  };

  const middlewares = [];
  const errorMiddlewares = [];

  async function parseBody(req) {
    return new Promise((resolve, reject) => {
      const chunks = [];

      req.on('data', (chunk) => {
        chunks.push(chunk);
      });

      req.on('end', () => {
        if (!chunks.length) {
          return resolve(null);
        }

        const raw = Buffer.concat(chunks).toString('utf8');
        const contentType = req.headers['content-type'] || '';

        try {
          if (contentType.includes('application/json')) {
            return resolve(JSON.parse(raw));
          }

          if (contentType.includes('application/x-www-form-urlencoded')) {
            const params = new URLSearchParams(raw);
            const obj = {};
            for (const [key, value] of params.entries()) {
              obj[key] = value;
            }
            return resolve(obj);
          }

          return resolve(raw);
        } catch (err) {
          return reject(err);
        }
      });

      req.on('error', reject);
    });
  }

  function enhanceResponse(res) {
    res.status = function (code) {
      res.statusCode = code;
      return res;
    };

    res.json = function (data) {
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
      }
      res.end(JSON.stringify(data));
    };

    res.send = function (data) {
      if (data === null || data === undefined) {
        return res.end();
      }

      if (typeof data === 'object') {
        return res.json(data);
      }

      if (!res.headersSent) {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      }
      res.end(String(data));
    };
  }

  function matchRoute(method, path) {
    const candidates = routes[method] || [];

    for (const route of candidates) {
      const match = route.regex.exec(path);
      if (match) {
        const params = {};
        route.keys.forEach((key, index) => {
          params[key] = match[index + 1];
        });

        return { route, params };
      }
    }

    return null;
  }

  function runStack(stack, req, res, errorMiddlewares) {
    let index = 0;

    function runErrorHandlers(err) {
      let errIndex = 0;

      function nextErr(nextErrValue) {
        const handler = errorMiddlewares[errIndex++];

        if (!handler) {
          if (!res.writableEnded) {
            res
              .status(500)
              .json({ error: 'Internal Server Error', details: String(nextErrValue || err) });
          }
          return;
        }

        try {
          handler(nextErrValue || err, req, res, nextErr);
        } catch (e) {
          nextErr(e);
        }
      }

      nextErr(err);
    }

    function next(err) {
      if (err) {
        return runErrorHandlers(err);
      }

      const layer = stack[index++];
      if (!layer) {
        if (!res.writableEnded) {
          res.end();
        }
        return;
      }

      try {
        layer(req, res, next);
      } catch (e) {
        next(e);
      }
    }

    next();
  }

  async function handleRequest(req, res) {
    enhanceResponse(res);

    const parsedUrl = url.parse(req.url, true);
    req.path = parsedUrl.pathname || '/';
    req.query = parsedUrl.query || {};
    req.params = {};

    try {
      req.body = await parseBody(req);
    } catch (err) {
      return res.status(400).json({ error: 'Invalid JSON body', details: String(err.message || err) });
    }

    const method = req.method.toUpperCase();
    const match = matchRoute(method, req.path);

    if (!match) {
      res.status(404).json({ error: 'Not Found' });
      return;
    }

    req.params = match.params;
    const route = match.route;

    const stack = [...middlewares, ...route.middlewares, route.handler];
    runStack(stack, req, res, errorMiddlewares);
  }

  const app = {
    use(fn) {
      if (typeof fn !== 'function') return;

      if (fn.length === 4) {
        errorMiddlewares.push(fn);
      } else {
        middlewares.push(fn);
      }
    },

    listen(port, callback) {
      const server = http.createServer((req, res) => {
        handleRequest(req, res).catch((err) => {
          if (!res.writableEnded) {
            res
              .status(500)
              .json({ error: 'Unexpected server error', details: String(err.message || err) });
          }
        });
      });

      server.listen(port, callback);
      return server;
    },
  };

  ['get', 'post', 'put', 'patch', 'delete'].forEach((method) => {
    app[method] = (path, ...handlers) => {
      if (!path || typeof path !== 'string' || !handlers.length) return;

      const { regex, keys } = compilePath(path);
      const flatHandlers = handlers.flat();
      const routeMiddlewares = flatHandlers.slice(0, -1);
      const handler = flatHandlers[flatHandlers.length - 1];

      routes[method.toUpperCase()].push({
        path,
        regex,
        keys,
        middlewares: routeMiddlewares,
        handler,
      });
    };
  });

  return app;
}

module.exports = createApp;


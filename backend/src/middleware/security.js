import helmet from 'helmet';

export function securityHeaders() {
  const helmetMiddleware = helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        "img-src": ["'self'", 'data:', 'https:', 'blob:'],
      },
    },
  });
  return (req, res, next) => helmetMiddleware(req, res, next);
}


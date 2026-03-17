// Production-only configuration and validation
import { AppError } from '../middleware/errorHandler.js';

export const validateProductionEnv = () => {
  const required = ['DATABASE_URL', 'JWT_SECRET', 'NODE_ENV'];
  const missing = required.filter(v => !process.env[v]);
  
  if (missing.length > 0) {
    throw new AppError(
      500,
      `Missing required env vars: ${missing.join(', ')}`
    );
  }
  
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    throw new AppError(500, 'JWT_SECRET must be at least 32 characters');
  }
  
  if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'development') {
    throw new AppError(500, 'NODE_ENV must be "production" or "development"');
  }
};

export const productionConfig = {
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
  },
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
    optionsSuccessStatus: 200
  },
  helmet: {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      }
    },
    hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
    frameguard: { action: 'deny' },
    xssFilter: true,
    noSniff: true
  },
  trustProxy: process.env.TRUST_PROXY === 'true',
  compression: { threshold: 1024 }
};

export const getProductionUrl = (): string => {
  const protocol = process.env.SSL_ENABLED === 'true' ? 'https' : 'http';
  const host = process.env.APP_HOST || 'localhost';
  const port = process.env.PORT || '3000';
  return `${protocol}://${host}:${port}`;
};

import express from 'express';
import dotenv from 'dotenv';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import pino from 'pino';
import pinoHttp from 'pino-http';
import { errors } from 'celebrate';

import { connectMongo } from './lib/db.js';
import { securityHeaders } from './middleware/security.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRouter from './routes/auth.js';
import jobsRouter from './routes/jobs.js';
import adminRouter from './routes/admin.js';
import postsRouter from './routes/posts.js';
import aiRouter from './routes/ai.js';
import { scheduleAggregation } from './scheduler/aggregation.js';

dotenv.config();

const app = express();
const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

app.use(pinoHttp({ logger }));
app.use(helmet());
app.use(compression());
app.use(securityHeaders());
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*', credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 1000, standardHeaders: true, legacyHeaders: false });
app.use(limiter);

app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'careercompass-backend', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/posts', postsRouter);
app.use('/api/ai', aiRouter);

app.use(errors());
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 8080;

async function start() {
  await connectMongo();
  app.listen(PORT, () => {
    logger.info(`Backend listening on :${PORT}`);
  });
  scheduleAggregation();
}

start().catch((err) => {
  logger.error(err, 'Failed to start server');
  process.exit(1);
});

export default app;


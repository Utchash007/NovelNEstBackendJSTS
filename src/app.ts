import express from 'express';
import cors from 'cors';
import config from './config';
import apiRouter from './routes';
import errorHandler from './middleware/error-handler';

const app = express();

// Apply global middleware
const allowedOrigins = config.CORS_ORIGIN.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (no Origin header), e.g. curl or tests
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      // '*' (the default) reflects any origin in development only.
      // In production a wildcard origin must never be combined with
      // credentials, so set explicit origins via CORS_ORIGIN there.
      if (allowedOrigins.includes('*') && config.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json());

// Mount API routes under /api
app.use('/api', apiRouter);

// Global Error Handler
app.use(errorHandler);

export default app;

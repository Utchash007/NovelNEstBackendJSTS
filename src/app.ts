import express from 'express';
import cors from 'cors';
import config from './config';
import apiRouter from './routes';
import errorHandler from './middleware/error-handler';

const app = express();

// Apply global middleware
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow all origins dynamically
      callback(null, true);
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

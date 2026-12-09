import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { UPLOAD_DIR } from './config/paths.js';
import { errorHandler, notFound } from './middleware/error.js';
import routes from './routes/index.js';
import { ApiError } from './utils/ApiError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set('trust proxy', 1); // needed behind Render / Railway / Nginx for rate limiting
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // allow images on the client origin
app.use(
  cors({
    origin: (origin, cb) =>
      !origin || env.clientUrls.includes(origin) ? cb(null, true) : cb(ApiError.forbidden(`CORS blocked for origin ${origin}. Add it to CLIENT_URL.`)),
    credentials: true,
  })
);
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));
if (!env.isProd) app.use(morgan('dev'));

app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));
app.use('/api', routes);

// Optional: serve the built React app from the same server (single-service deploy).
const clientDist = path.resolve(__dirname, '../../client/dist');
if (env.isProd && process.env.SERVE_CLIENT === 'true' && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api|uploads).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

export default app;

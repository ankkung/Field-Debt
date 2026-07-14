import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import './db.js';
import { uploadsDir } from './upload.js';
import { authRouter } from './routes/auth.js';
import { ocrRouter } from './routes/ocr.js';
import { tripsRouter } from './routes/trips.js';
import { visitsRouter } from './routes/visits.js';
import { dashboardRouter } from './routes/dashboard.js';
import { meRouter } from './routes/me.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

app.use('/api/auth', authRouter);
app.use('/api/ocr', ocrRouter);
app.use('/api/trips', tripsRouter);
app.use('/api/visits', visitsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/me', meRouter);

app.get('/api/health', (req, res) => res.json({ ok: true }));

// In a single-service deploy, the client's production build is served straight from here.
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api|\/uploads).*/, (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'internal_error' });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`KBao FCP server listening on :${port}`));

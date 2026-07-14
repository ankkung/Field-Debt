import { Router } from 'express';
import fs from 'node:fs';
import { requireAuth } from '../auth.js';
import { upload } from '../upload.js';
import { readOdometer, readDocument } from '../ocr.js';

export const ocrRouter = Router();

ocrRouter.use(requireAuth);

ocrRouter.post('/odometer', upload.single('photo'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'missing_photo' });
  const buffer = fs.readFileSync(req.file.path);
  const result = await readOdometer(buffer, req.file.mimetype);
  res.json({ ...result, photo: req.file.filename });
});

ocrRouter.post('/document', upload.single('photo'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'missing_photo' });
  const buffer = fs.readFileSync(req.file.path);
  const result = await readDocument(buffer, req.file.mimetype);
  res.json({ ...result, photo: req.file.filename });
});

// Plain evidence photo upload with no OCR (extra evidence shots).
ocrRouter.post('/photo', upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'missing_photo' });
  res.json({ ok: true, photo: req.file.filename });
});

import express from 'express';
import axios from 'axios';
import FormData from 'form-data';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
const upload = multer({ limits: { fileSize: 5 * 1024 * 1024 } });
const AI_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

router.get('/health', async (req, res, next) => {
  try {
    const { data } = await axios.get(`${AI_URL}/health`, { timeout: 15000 });
    res.json(data);
  } catch (e) {
    next(e);
  }
});

router.post('/analyze', requireAuth, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'file is required' });
    const form = new FormData();
    form.append('file', req.file.buffer, { filename: req.file.originalname, contentType: req.file.mimetype });
    const { data } = await axios.post(`${AI_URL}/analyze/resume`, form, { headers: form.getHeaders(), timeout: 60000 });
    res.json(data);
  } catch (e) {
    next(e);
  }
});

export default router;


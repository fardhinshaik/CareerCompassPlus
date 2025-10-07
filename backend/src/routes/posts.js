import express from 'express';
import { celebrate, Joi, Segments } from 'celebrate';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Minimal posting endpoint for HR/Admin to add manual jobs
router.post(
  '/job',
  requireAuth,
  requireRole('HR', 'Admin'),
  celebrate({
    [Segments.BODY]: Joi.object({
      title: Joi.string().required(),
      company: Joi.string().required(),
      location: Joi.string().allow(''),
      description: Joi.string().allow(''),
      url: Joi.string().uri().required(),
      employmentType: Joi.string().allow(''),
      skills: Joi.array().items(Joi.string()),
      postedAt: Joi.date(),
    }),
  }),
  async (req, res, next) => {
    try {
      const payload = req.body;
      const doc = {
        ...payload,
        source: 'Manual',
        externalId: payload.url,
        normalizedHash: undefined,
      };
      // reuse normalizer logic via dynamic import to avoid circular deps
      const { normalizeJob } = await import('../services/normalize.js');
      const normalized = normalizeJob(doc);
      const { Job } = await import('../models/Job.js');
      const created = await Job.findOneAndUpdate(
        { normalizedHash: normalized.normalizedHash },
        { $set: normalized },
        { upsert: true, new: true }
      );
      res.status(201).json({ job: created });
    } catch (e) {
      next(e);
    }
  }
);

export default router;


import express from 'express';
import { celebrate, Joi, Segments } from 'celebrate';
import { Job } from '../models/Job.js';
import { aggregateJobs } from '../services/aggregate.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get(
  '/',
  celebrate({
    [Segments.QUERY]: Joi.object({
      q: Joi.string().allow(''),
      location: Joi.string().allow(''),
      page: Joi.number().integer().min(1).default(1),
      limit: Joi.number().integer().min(1).max(100).default(20),
    }),
  }),
  async (req, res, next) => {
    try {
      const { q, location, page, limit } = req.query;
      const filter = {};
      if (q) filter.$text = { $search: q };
      if (location) filter.location = new RegExp(location, 'i');
      const jobs = await Job.find(filter)
        .sort({ postedAt: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();
      const total = await Job.countDocuments(filter);
      res.json({ jobs, total, page, limit });
    } catch (e) {
      next(e);
    }
  }
);

router.post(
  '/aggregate',
  requireAuth,
  celebrate({
    [Segments.BODY]: Joi.object({ query: Joi.string().default('software intern'), location: Joi.string().default('India'), pages: Joi.number().integer().min(1).max(5).default(1) }),
  }),
  async (req, res, next) => {
    try {
      const { query, location, pages } = req.body;
      const count = await aggregateJobs({ query, location, pages });
      res.json({ ok: true, upserted: count });
    } catch (e) {
      next(e);
    }
  }
);

export default router;


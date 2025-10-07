import express from 'express';
import { celebrate, Joi, Segments } from 'celebrate';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { Job } from '../models/Job.js';

const router = express.Router();

router.use(requireAuth, requireRole('Admin'));

router.get('/stats', async (req, res, next) => {
  try {
    const bySource = await Job.aggregate([
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const recent = await Job.find().sort({ createdAt: -1 }).limit(10).lean();
    res.json({ bySource, recent });
  } catch (e) {
    next(e);
  }
});

router.delete(
  '/jobs',
  celebrate({ [Segments.QUERY]: Joi.object({ source: Joi.string().required() }) }),
  async (req, res, next) => {
    try {
      const { source } = req.query;
      const r = await Job.deleteMany({ source });
      res.json({ ok: true, deleted: r.deletedCount });
    } catch (e) {
      next(e);
    }
  }
);

export default router;


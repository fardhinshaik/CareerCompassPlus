import express from 'express';
import bcrypt from 'bcryptjs';
import { celebrate, Joi, Segments } from 'celebrate';
import { User } from '../models/User.js';
import { signJwt } from '../utils/jwt.js';

const router = express.Router();

router.post(
  '/register',
  celebrate({
    [Segments.BODY]: Joi.object({
      name: Joi.string().min(2).max(100).required(),
      email: Joi.string().email().required(),
      password: Joi.string().min(8).max(128).required(),
      role: Joi.string().valid('Student', 'HR', 'Admin').default('Student'),
    }),
  }),
  async (req, res, next) => {
    try {
      const { name, email, password, role } = req.body;
      const existing = await User.findOne({ email });
      if (existing) return res.status(409).json({ error: 'Email already registered' });
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({ name, email, passwordHash, role });
      const token = signJwt({ sub: user.id, email: user.email, role: user.role, name: user.name });
      res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (e) {
      next(e);
    }
  }
);

router.post(
  '/login',
  celebrate({
    [Segments.BODY]: Joi.object({ email: Joi.string().email().required(), password: Joi.string().required() }),
  }),
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });
      const ok = await user.comparePassword(password);
      if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
      const token = signJwt({ sub: user.id, email: user.email, role: user.role, name: user.name });
      res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (e) {
      next(e);
    }
  }
);

export default router;


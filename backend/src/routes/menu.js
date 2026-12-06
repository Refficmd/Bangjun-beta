import { Router } from 'express';
import Joi from 'joi';
import { pool } from '../db.js';
import { ah, validate, requireAdmin, AppError } from '../middleware.js';

const r = Router();
const toMenu = (m) => ({ id: m.id, name: m.name, price: m.price, category: m.category,
  description: m.description, hasSauce: m.has_sauce, available: m.available });

const base = {
  name: Joi.string().trim().min(2).max(80),
  price: Joi.number().integer().min(0).max(1000000),
  category: Joi.string().trim().min(1).max(40),
  description: Joi.string().trim().allow('').max(120),
  hasSauce: Joi.boolean(),
  available: Joi.boolean(),
};
const createSchema = Joi.object({ ...base, name: base.name.required(), price: base.price.required(),
  category: base.category.required() });
const updateSchema = Joi.object(base).min(1);
const idSchema = Joi.object({ id: Joi.number().integer().positive().required() });

r.get('/', ah(async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM menu_items ORDER BY category, id');
  res.json({ data: rows.map(toMenu) });
}));

r.post('/', requireAdmin, validate(createSchema), ah(async (req, res) => {
  const b = req.body;
  const { rows } = await pool.query(
    `INSERT INTO menu_items (name, price, category, description, has_sauce, available)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [b.name, b.price, b.category, b.description ?? '', b.hasSauce ?? false, b.available ?? true]);
  res.status(201).json({ data: toMenu(rows[0]) });
}));

r.patch('/:id', requireAdmin, validate(idSchema, 'params'), validate(updateSchema), ah(async (req, res) => {
  const cols = { name: 'name', price: 'price', category: 'category', description: 'description',
    hasSauce: 'has_sauce', available: 'available' };
  const keys = Object.keys(req.body);
  const sets = keys.map((k, i) => `${cols[k]} = $${i + 1}`);
  const { rows } = await pool.query(
    `UPDATE menu_items SET ${sets.join(', ')} WHERE id = $${keys.length + 1} RETURNING *`,
    [...keys.map((k) => req.body[k]), req.params.id]);
  if (!rows[0]) throw new AppError(404, 'NOT_FOUND', 'Menu tidak ditemukan.');
  res.json({ data: toMenu(rows[0]) });
}));

r.delete('/:id', requireAdmin, validate(idSchema, 'params'), ah(async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM menu_items WHERE id = $1', [req.params.id]);
  if (!rowCount) throw new AppError(404, 'NOT_FOUND', 'Menu tidak ditemukan.');
  res.status(204).end();
}));

export default r;

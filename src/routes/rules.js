import express from 'express';
import { pool } from '../db/pool.js';

const router = express.Router();

router.post('/', async (req, res) => {
    const { name, type, config } = req.body;
    if (!name || !type || config == null) {
        return res.status(400).json({ error: 'name, type, and config are required' });
    }

    if (type === 'daily_cap') {
        const conflict = await pool.query(
            'SELECT id FROM rules WHERE type = $1 AND active = true',
            ['daily_cap']
        );
        if (conflict.rowCount > 0) {
            return res.status(400).json({ error: 'Only one active daily_cap rule is allowed at a time. Deactivate the existing one first.' });
        }
    }

    const result = await pool.query(
        'INSERT INTO rules (name, type, config) VALUES ($1, $2, $3) RETURNING *',
        [name, type, config]
    );

    res.status(201).json(result.rows[0]);
});

router.patch('/:id', async (req, res) => {
    const { id } = req.params;
    const { name, config } = req.body;
    if (name == null && config == null) {
        return res.status(400).json({ error: 'name or config is required' });
    }

    const fields = [];
    const values = [];
    let index = 1;

    if (name != null) {
        fields.push(`name = $${index++}`);
        values.push(name);
    }
    if (config != null) {
        fields.push(`config = $${index++}`);
        values.push(config);
    }
    values.push(id);

    const result = await pool.query(
        `UPDATE rules SET ${fields.join(', ')}, updated_at = now() WHERE id = $${index} RETURNING *`,
        values
    );

    if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Rule not found' });
    }

    res.json(result.rows[0]);
});

router.post('/:id/activate', async (req, res) => {
    const { id } = req.params;

    const ruleResult = await pool.query('SELECT id, type FROM rules WHERE id = $1', [id]);
    if (ruleResult.rowCount === 0) {
        return res.status(404).json({ error: 'Rule not found' });
    }

    if (ruleResult.rows[0].type === 'daily_cap') {
        const conflict = await pool.query(
            'SELECT id FROM rules WHERE type = $1 AND active = true AND id != $2',
            ['daily_cap', id]
        );
        if (conflict.rowCount > 0) {
            return res.status(400).json({ error: 'Only one active daily_cap rule is allowed at a time. Deactivate the existing one first.' });
        }
    }

    const result = await pool.query(
        'UPDATE rules SET active = true, updated_at = now() WHERE id = $1 RETURNING *',
        [id]
    );
    res.json(result.rows[0]);
});

router.post('/:id/deactivate', async (req, res) => {
    const { id } = req.params;
    const result = await pool.query(
        'UPDATE rules SET active = false, updated_at = now() WHERE id = $1 RETURNING *',
        [id]
    );
    if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Rule not found' });
    }
    res.json(result.rows[0]);
});

router.get('/', async (req, res) => {
    const { active } = req.query;
    let query = 'SELECT * FROM rules';
    const values = [];

    if (active != null) {
        query += ' WHERE active = $1';
        values.push(active === 'true');
    }

    const result = await pool.query(query, values);
    res.json(result.rows);
});

export default router;

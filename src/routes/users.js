import express from 'express';
import { pool } from '../db/pool.js';

const router = express.Router();

router.get('/:id/balance', async (req, res) => {
    const { id } = req.params;
    const result = await pool.query(
        'SELECT COALESCE(SUM(points), 0) AS balance FROM points_ledger WHERE user_id = $1',
        [id]
    );
    res.json({ userId: id, balance: Number(result.rows[0].balance) });
});

router.get('/:id/history', async (req, res) => {
    const { id } = req.params;
    const result = await pool.query(
        `SELECT pl.id, pl.transaction_id, pl.rule_id, pl.user_id, pl.points, pl.created_at,
            r.name AS rule_name, r.type AS rule_type, r.config AS rule_config,
            t.amount AS transaction_amount, t.category AS transaction_category,
            t.merchant AS transaction_merchant, t.occurred_at AS transaction_occurred_at,
            t.idempotency_key AS transaction_idempotency_key
       FROM points_ledger pl
       JOIN rules r ON pl.rule_id = r.id
       JOIN transactions t ON pl.transaction_id = t.id
       WHERE pl.user_id = $1
       ORDER BY pl.created_at DESC`,
        [id]
    );
    res.json(result.rows);
});

export default router;

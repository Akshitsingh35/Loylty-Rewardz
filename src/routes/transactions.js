import express from 'express';
import { pool } from '../db/pool.js';
import { processTransaction } from '../engine/processTransaction.js';

const router = express.Router();

router.post('/', async (req, res) => {
    const { idempotencyKey, userId, amount, category, merchant, occurredAt } = req.body;
    const amountNumber = Number(amount);
    const occurredAtDate = new Date(occurredAt);

    if (!idempotencyKey || !userId || amount == null || !occurredAt) {
        return res.status(400).json({ error: 'idempotencyKey, userId, amount, and occurredAt are required' });
    }

    if (!Number.isFinite(amountNumber) || amountNumber < 0) {
        return res.status(400).json({ error: 'amount must be a non-negative number' });
    }

    if (Number.isNaN(occurredAtDate.getTime())) {
        return res.status(400).json({ error: 'occurredAt must be a valid date' });
    }

    try {
        const result = await processTransaction({
            idempotencyKey,
            userId,
            amount: amountNumber,
            category,
            merchant,
            occurredAt: occurredAtDate
        });
        return res.status(result.existing ? 200 : 201).json(result);
    } catch (error) {
        console.error('Transaction processing failed', error);
        return res.status(500).json({ error: 'Failed to process transaction' });
    }
});

export default router;

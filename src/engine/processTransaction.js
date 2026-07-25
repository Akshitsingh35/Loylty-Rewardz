import { pool } from '../db/pool.js';
import { evaluators } from './evaluators.js';

const startOfToday = (date) => {
    const d = new Date(date);
    d.setUTCHours(0, 0, 0, 0);
    return d.toISOString();
};

export const processTransaction = async ({ idempotencyKey, userId, amount, category, merchant, occurredAt }) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const insertTxn = await client.query(
            `INSERT INTO transactions (idempotency_key, user_id, amount, category, merchant, occurred_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING id`,
            [idempotencyKey, userId, amount, category, merchant, occurredAt]
        );

        if (insertTxn.rowCount === 0) {
            const existingTxn = await client.query(
                'SELECT id, idempotency_key, user_id, amount, category, merchant, occurred_at, created_at FROM transactions WHERE idempotency_key = $1',
                [idempotencyKey]
            );
            await client.query('COMMIT');
            return { existing: true, transaction: existingTxn.rows[0] };
        }

        const transactionId = insertTxn.rows[0].id;

        const rulesResult = await client.query('SELECT * FROM rules WHERE active = true ORDER BY created_at ASC');
        const rules = rulesResult.rows;

        const earningRules = rules.filter((rule) => rule.type !== 'daily_cap');
        const capRules = rules.filter((rule) => rule.type === 'daily_cap');

        const earningRows = [];
        let proposedTotal = 0;

        const txn = { idempotencyKey, userId, amount, category, merchant, occurredAt };

        for (const rule of earningRules) {
            const evaluator = evaluators[rule.type];
            if (!evaluator) continue;
            const points = evaluator(txn, rule.config);
            if (points > 0) {
                proposedTotal += points;
                earningRows.push({ ruleId: rule.id, points });
            }
        }

        const ledgerRows = [...earningRows];

        for (const capRule of capRules) {
            const start = startOfToday(occurredAt);
            const todayTotalResult = await client.query(
                `SELECT COALESCE(SUM(points), 0) AS today_total
         FROM points_ledger
         WHERE user_id = $1
           AND created_at >= $2`,
                [userId, start]
            );
            const todayTotal = Number(todayTotalResult.rows[0].today_total);

            const allowed = Number(capRule.config.maxPerDay) - todayTotal;
            if (proposedTotal > allowed) {
                const adjustment = Math.max(-proposedTotal, Math.min(0, allowed - proposedTotal));
                if (adjustment !== 0) {
                    ledgerRows.push({ ruleId: capRule.id, points: adjustment });
                }
            }
        }

        for (const row of ledgerRows) {
            await client.query(
                `INSERT INTO points_ledger (transaction_id, rule_id, user_id, points)
         VALUES ($1, $2, $3, $4)`,
                [transactionId, row.ruleId, userId, row.points]
            );
        }

        await client.query('COMMIT');

        return {
            existing: false,
            transaction: {
                id: transactionId,
                idempotencyKey,
                userId,
                amount,
                category,
                merchant,
                occurredAt
            },
            awarded: ledgerRows
        };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

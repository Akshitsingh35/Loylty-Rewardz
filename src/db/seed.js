import fs from 'fs';
import path from 'path';
import { pool } from './pool.js';

const run = async () => {
    const migrationPath = path.resolve('src/db/migrations/001_init.sql');
    const migrationSql = fs.readFileSync(migrationPath, 'utf8');

    await pool.query(migrationSql);

    const insertRules = `
    INSERT INTO rules (name, type, config)
    VALUES ($1, $2, $3)
    ON CONFLICT (name) DO NOTHING;
  `;

    await pool.query(insertRules, [
        'Flat rate 1 point per ₹100',
        'flat_rate',
        JSON.stringify({ amountPerPoint: 100 })
    ]);

    await pool.query(insertRules, [
        'Daily cap 1000 points',
        'daily_cap',
        JSON.stringify({ maxPerDay: 1000 })
    ]);

    await pool.query(insertRules, [
        'Dining bonus 1 point per ₹50',
        'flat_rate',
        JSON.stringify({ amountPerPoint: 50, category: 'dining' })
    ]);

    await pool.query(insertRules, [
        'Fuel bonus 1 point per ₹33',
        'flat_rate',
        JSON.stringify({ amountPerPoint: 33, category: 'fuel' })
    ]);

    console.log('Seed completed');
    await pool.end();
};

run().catch((error) => {
    console.error(error);
    process.exit(1);
});

import pg from 'pg';
import './env.js';

const { Pool } = pg;

// const connectionString =
//   process.env.NODE_ENV === 'test' && process.env.TEST_DATABASE_URL
//     ? process.env.TEST_DATABASE_URL
//     : process.env.DATABASE_URL || process.env.PG_CONNECTION_STRING || 'postgres://postgres:postgres@localhost:5432/loyalty_rewardz';

const connectionString =
  process.env.DATABASE_URL || process.env.PG_CONNECTION_STRING || 'postgres://postgres:postgres@localhost:5432/loyalty_rewardz';

export const pool = new Pool({ connectionString });

import express from 'express';
import rulesRouter from './routes/rules.js';
import transactionsRouter from './routes/transactions.js';
import usersRouter from './routes/users.js';

const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Points accrual engine' });
});

app.use('/rules', rulesRouter);
app.use('/transactions', transactionsRouter);
app.use('/users', usersRouter);

const port = process.env.PORT ? Number(process.env.PORT) : 3000;
// if (process.env.NODE_ENV !== 'test') {
//     app.listen(port, () => {
//         console.log(`Server running on http://localhost:${port}`);
//     });
// }
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});

export default app;

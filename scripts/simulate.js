import { randomUUID } from 'crypto';

const url = process.env.SERVER_URL || 'http://localhost:3000/transactions';
const users = ['user-1', 'user-2', 'user-3'];
const categories = ['groceries', 'dining', 'travel', 'electronics'];
const merchants = ['Cafe Momo', 'SuperMart', 'TransitCo', 'BookShop'];

const randomAmount = () => Math.round((Math.random() * 900 + 100) * 100) / 100;
const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

const sendTransaction = async () => {
    const body = {
        idempotencyKey: randomUUID(),
        userId: randomItem(users),
        amount: randomAmount(),
        category: randomItem(categories),
        merchant: randomItem(merchants),
        occurredAt: new Date().toISOString()
    };

    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });

    const data = await res.json();
    console.log('sent', body, '=>', data);
};

const main = async () => {
    console.log(`Posting transactions to ${url}`);
    for (let i = 0; i < 20; i += 1) {
        await sendTransaction();
        await new Promise((resolve) => setTimeout(resolve, 500));
    }
};

main().catch((error) => {
    console.error(error);
    process.exit(1);
});

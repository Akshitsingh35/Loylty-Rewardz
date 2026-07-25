import { useEffect, useRef, useState } from 'react';
import { RefreshCw, Send, Play, Square } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../components/Toast';

const categories = ['groceries', 'dining', 'travel', 'electronics'];
const merchants = ['SuperMart', 'Cafe Momo', 'TransitCo', 'BookShop'];
const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomAmount = () => Math.round((Math.random() * 900 + 100) * 100) / 100;

export function Transactions() {
    const [form, setForm] = useState({
        userId: 'user-1',
        amount: '250',
        category: 'groceries',
        merchant: 'SuperMart',
        idempotencyKey: crypto.randomUUID(),
    });
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);
    const toast = useToast();

    // Simulator state
    const [simUserId, setSimUserId] = useState('sim-user-1');
    const [simRunning, setSimRunning] = useState(false);
    const [simCount, setSimCount] = useState(0);
    const [simTotal, setSimTotal] = useState(20);
    const [simBalance, setSimBalance] = useState(null);
    const [simHistory, setSimHistory] = useState([]);
    const stopFlagRef = useRef(false);
    const countRef = useRef(0);

    const regenKey = () => setForm((f) => ({ ...f, idempotencyKey: crypto.randomUUID() }));

    const submit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const data = await api.createTransaction({
                idempotencyKey: form.idempotencyKey,
                userId: form.userId,
                amount: Number(form.amount),
                category: form.category,
                merchant: form.merchant,
                occurredAt: new Date().toISOString(),
            });
            setResult(data);
            if (data.existing) {
                toast.error('This transaction was already processed (duplicate idempotency key).');
            } else {
                toast.success('Transaction processed.');
            }
            regenKey();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const fireOneSimTxn = async () => {
        const data = await api.createTransaction({
            idempotencyKey: crypto.randomUUID(),
            userId: simUserId,
            amount: randomAmount(),
            category: randomItem(categories),
            merchant: randomItem(merchants),
            occurredAt: new Date().toISOString(),
        });
        const balanceRes = await api.getBalance(simUserId);
        setSimBalance(balanceRes.balance);
        setSimHistory((prev) => [data, ...prev].slice(0, 8));
        countRef.current += 1;
        setSimCount(countRef.current);
    };

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    const startSimulation = async () => {
        countRef.current = 0;
        setSimCount(0);
        setSimHistory([]);
        setSimRunning(true);
        stopFlagRef.current = false;

        for (let i = 0; i < simTotal; i += 1) {
            if (stopFlagRef.current) break;
            await fireOneSimTxn();
            if (stopFlagRef.current) break;
            if (i < simTotal - 1) await sleep(1200);
        }

        setSimRunning(false);
    };

    const stopSimulation = () => {
        stopFlagRef.current = true;
        setSimRunning(false);
    };

    useEffect(() => () => { stopFlagRef.current = true; }, []);

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-xl font-semibold text-gray-900">Transactions</h1>
                <p className="mt-1 text-sm text-gray-500">Fire mock transactions against the accrual engine.</p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="text-sm font-semibold text-gray-900">Send a transaction</h2>
                    <form onSubmit={submit} className="mt-4 space-y-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-500">User ID</label>
                            <input
                                value={form.userId}
                                onChange={(e) => setForm({ ...form, userId: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-500">Amount (₹)</label>
                                <input
                                    type="number"
                                    value={form.amount}
                                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                                    className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500">Category</label>
                                <input
                                    value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500">Merchant</label>
                            <input
                                value={form.merchant}
                                onChange={(e) => setForm({ ...form, merchant: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500">Idempotency key</label>
                            <div className="mt-1 flex gap-2">
                                <input
                                    value={form.idempotencyKey}
                                    onChange={(e) => setForm({ ...form, idempotencyKey: e.target.value })}
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-mono focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                                />
                                <button
                                    type="button"
                                    onClick={regenKey}
                                    className="flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
                                >
                                    <RefreshCw size={13} /> New
                                </button>
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60"
                        >
                            <Send size={14} /> {submitting ? 'Sending…' : 'Send transaction'}
                        </button>
                    </form>

                    {result && (
                        <div className="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            {result.existing ? (
                                <p className="text-sm font-medium text-amber-700">
                                    This transaction was already processed — no new points were awarded.
                                </p>
                            ) : (
                                <>
                                    <p className="text-sm font-medium text-gray-800">Rules fired</p>
                                    <ul className="mt-2 space-y-1">
                                        {result.awarded.length === 0 && (
                                            <li className="text-sm text-gray-500">No active rule matched this transaction.</li>
                                        )}
                                        {result.awarded.map((row, i) => (
                                            <li key={i} className="flex justify-between text-sm">
                                                <span className="text-gray-600">Rule {row.ruleId.slice(0, 8)}…</span>
                                                <span className={row.points < 0 ? 'font-semibold text-red-600' : 'font-semibold text-emerald-600'}>
                                                    {row.points > 0 ? '+' : ''}
                                                    {row.points}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="mt-2 flex justify-between border-t border-gray-200 pt-2 text-sm font-semibold text-gray-900">
                                        <span>Net total</span>
                                        <span>{result.awarded.reduce((s, r) => s + r.points, 0)}</span>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="text-sm font-semibold text-gray-900">Live simulator</h2>
                    <p className="mt-1 text-xs text-gray-500">
                        Fires randomized transactions at an interval so you can watch a balance accrue live.
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-500">User ID</label>
                            <input
                                value={simUserId}
                                disabled={simRunning}
                                onChange={(e) => setSimUserId(e.target.value)}
                                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:bg-gray-50"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500">Transaction count</label>
                            <input
                                type="number"
                                min="1"
                                value={simTotal}
                                disabled={simRunning}
                                onChange={(e) => setSimTotal(Number(e.target.value))}
                                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:bg-gray-50"
                            />
                        </div>
                    </div>

                    <button
                        onClick={simRunning ? stopSimulation : startSimulation}
                        className={`mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white ${simRunning ? 'bg-red-600 hover:bg-red-700' : 'bg-accent hover:bg-accent-hover'
                            }`}
                    >
                        {simRunning ? <Square size={14} /> : <Play size={14} />}
                        {simRunning ? `Stop (${simCount}/${simTotal})` : 'Start simulation'}
                    </button>

                    <div className="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4 text-center">
                        <div className="text-xs font-medium text-gray-500">Live balance — {simUserId}</div>
                        <div className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                            {simBalance ?? '—'}
                        </div>
                    </div>

                    {simHistory.length > 0 && (
                        <ul className="mt-4 space-y-1.5">
                            {simHistory.map((h, i) => (
                                <li key={i} className="flex justify-between text-xs text-gray-500">
                                    <span>₹{h.transaction.amount} · {h.transaction.category}</span>
                                    <span className="font-medium text-emerald-600">
                                        +{h.awarded.reduce((s, r) => s + Math.max(r.points, 0), 0)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}

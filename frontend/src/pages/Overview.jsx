import { useEffect, useState } from 'react';
import { ListChecks, Wallet, Activity, Info } from 'lucide-react';
import { api } from '../api/client';
import { StatCard } from '../components/StatCard';
import { EmptyState } from '../components/EmptyState';
import { LedgerRow } from '../components/LedgerRow';

const startOfToday = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
};

export function Overview() {
    const [activeRuleCount, setActiveRuleCount] = useState(null);
    const [exampleUserId, setExampleUserId] = useState('user-1');
    const [balance, setBalance] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        Promise.all([api.listRules(true), api.getBalance(exampleUserId), api.getHistory(exampleUserId)])
            .then(([rules, balanceRes, historyRes]) => {
                if (cancelled) return;
                setActiveRuleCount(rules.length);
                setBalance(balanceRes.balance);
                setHistory(historyRes);
            })
            .finally(() => !cancelled && setLoading(false));
        return () => {
            cancelled = true;
        };
    }, [exampleUserId]);

    const todayStart = startOfToday();
    const pointsToday = history
        .filter((row) => new Date(row.created_at) >= todayStart)
        .reduce((sum, row) => sum + row.points, 0);

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-xl font-semibold text-gray-900">Overview</h1>
                <p className="mt-1 text-sm text-gray-500">Live snapshot of the points accrual engine.</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard label="Active rules" value={activeRuleCount ?? '—'} icon={ListChecks} />
                <StatCard
                    label={`Balance (${exampleUserId})`}
                    value={balance ?? '—'}
                    icon={Wallet}
                    hint="Derived from points_ledger"
                />
                <StatCard label={`Points today (${exampleUserId})`} value={pointsToday} icon={Activity} />
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-indigo-800">
                <Info size={14} className="mt-0.5 shrink-0" />
                <span>
                    The backend doesn't expose a cross-user aggregate endpoint, so "today's totals" and "recent activity"
                    are scoped to one example user rather than faked. Change the user below to inspect a different one.
                    <input
                        value={exampleUserId}
                        onChange={(e) => setExampleUserId(e.target.value)}
                        className="ml-2 rounded-md border border-indigo-200 bg-white px-2 py-1 text-xs text-gray-800 focus:border-accent focus:outline-none"
                    />
                </span>
            </div>

            <div className="mt-8">
                <h2 className="text-sm font-semibold text-gray-900">Recent activity</h2>
                <div className="mt-3 rounded-xl border border-gray-200 bg-white">
                    {loading ? (
                        <div className="px-4 py-8 text-center text-sm text-gray-400">Loading…</div>
                    ) : history.length === 0 ? (
                        <div className="p-4">
                            <EmptyState
                                icon={Activity}
                                title="No transactions yet"
                                description={`Send a transaction for "${exampleUserId}" to see activity here.`}
                            />
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100 text-left text-xs font-medium text-gray-400">
                                    <th className="px-4 py-2">Rule</th>
                                    <th className="px-4 py-2">Points</th>
                                    <th className="px-4 py-2">Amount</th>
                                    <th className="px-4 py-2">Category</th>
                                    <th className="px-4 py-2">Merchant</th>
                                    <th className="px-4 py-2">When</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.slice(0, 10).map((row) => (
                                    <LedgerRow key={row.id} row={row} />
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

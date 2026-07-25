import { useState } from 'react';
import { Search, Wallet, ArrowUpDown } from 'lucide-react';
import { api } from '../api/client';
import { LedgerRow } from '../components/LedgerRow';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../components/Toast';

export function Users() {
    const [userId, setUserId] = useState('user-1');
    const [searchedId, setSearchedId] = useState(null);
    const [balance, setBalance] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sortAsc, setSortAsc] = useState(false);
    const toast = useToast();

    const search = async (e) => {
        e.preventDefault();
        if (!userId.trim()) return;
        setLoading(true);
        try {
            const [balanceRes, historyRes] = await Promise.all([api.getBalance(userId), api.getHistory(userId)]);
            setBalance(balanceRes.balance);
            setHistory(historyRes);
            setSearchedId(userId);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const sortedHistory = [...history].sort((a, b) =>
        sortAsc ? new Date(a.created_at) - new Date(b.created_at) : new Date(b.created_at) - new Date(a.created_at)
    );

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-xl font-semibold text-gray-900">Users</h1>
                <p className="mt-1 text-sm text-gray-500">Look up a user's balance and full ledger history.</p>
            </div>

            <form onSubmit={search} className="flex gap-2">
                <input
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder="Enter user ID, e.g. user-1"
                    className="w-full max-w-sm rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60"
                >
                    <Search size={14} /> {loading ? 'Searching…' : 'Search'}
                </button>
            </form>

            {searchedId && (
                <>
                    <div className="mt-6 flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-accent">
                            <Wallet size={18} />
                        </span>
                        <div>
                            <div className="text-xs font-medium text-gray-500">Balance — {searchedId}</div>
                            <div className="text-2xl font-semibold tracking-tight text-gray-900">{balance}</div>
                        </div>
                    </div>

                    <div className="mt-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-semibold text-gray-900">Ledger history</h2>
                            <button
                                onClick={() => setSortAsc((v) => !v)}
                                className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
                            >
                                <ArrowUpDown size={12} /> {sortAsc ? 'Oldest first' : 'Newest first'}
                            </button>
                        </div>

                        <div className="mt-3 rounded-xl border border-gray-200 bg-white">
                            {sortedHistory.length === 0 ? (
                                <div className="p-4">
                                    <EmptyState
                                        icon={Wallet}
                                        title="No history yet"
                                        description={`"${searchedId}" has no ledger entries.`}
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
                                        {sortedHistory.map((row) => (
                                            <LedgerRow key={row.id} row={row} />
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

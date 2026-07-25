import { AlertTriangle } from 'lucide-react';

export function LedgerRow({ row }) {
    const isNegative = row.points < 0;
    const isCapAdjustment = row.rule_type === 'daily_cap';

    return (
        <tr className="border-b border-gray-100 last:border-0">
            <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-800">{row.rule_name}</span>
                    {isCapAdjustment && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                            <AlertTriangle size={11} /> cap adjustment
                        </span>
                    )}
                </div>
            </td>
            <td className="px-4 py-3">
                <span className={`text-sm font-semibold ${isNegative ? 'text-red-600' : 'text-emerald-600'}`}>
                    {isNegative ? '' : '+'}
                    {row.points}
                </span>
            </td>
            <td className="px-4 py-3 text-sm text-gray-600">₹{row.transaction_amount}</td>
            <td className="px-4 py-3 text-sm text-gray-500">{row.transaction_category || '—'}</td>
            <td className="px-4 py-3 text-sm text-gray-500">{row.transaction_merchant || '—'}</td>
            <td className="px-4 py-3 text-sm text-gray-400">{new Date(row.created_at).toLocaleString()}</td>
        </tr>
    );
}

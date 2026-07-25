import { Pencil, Power, PowerOff } from 'lucide-react';
import { formatRuleConfig, ruleTypeLabel } from '../lib/formatRule';

export function RuleCard({ rule, onEdit, onToggle, busy, error }) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${rule.active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                                }`}
                        >
                            {rule.active ? 'Active' : 'Inactive'}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-accent">
                            {ruleTypeLabel(rule.type)}
                        </span>
                    </div>
                    <h3 className="mt-1.5 truncate text-sm font-semibold text-gray-900">{rule.name}</h3>
                    <p className="mt-0.5 text-sm text-gray-500">{formatRuleConfig(rule)}</p>
                    <p className="mt-1 text-xs text-gray-400">
                        Created {new Date(rule.created_at).toLocaleDateString()}
                    </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                    <button
                        onClick={() => onEdit(rule)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                        title="Edit rule"
                    >
                        <Pencil size={14} />
                    </button>
                    <button
                        onClick={() => onToggle(rule)}
                        disabled={busy}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg border text-gray-500 hover:bg-gray-50 disabled:opacity-50 ${rule.active ? 'border-red-200 hover:text-red-600' : 'border-emerald-200 hover:text-emerald-600'
                            }`}
                        title={rule.active ? 'Deactivate' : 'Activate'}
                    >
                        {rule.active ? <PowerOff size={14} /> : <Power size={14} />}
                    </button>
                </div>
            </div>
            {error && (
                <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {error}
                </div>
            )}
        </div>
    );
}

import { useEffect, useState } from 'react';
import { formatFlatRateConfig } from '../lib/formatRule';

const emptyForm = { name: '', type: 'flat_rate', amountPerPoint: '100', category: '', maxPerDay: '1000' };

export function RuleForm({ editingRule, onSubmit, onCancel, submitting, error }) {
    const [form, setForm] = useState(emptyForm);

    useEffect(() => {
        if (editingRule) {
            setForm({
                name: editingRule.name,
                type: editingRule.type,
                amountPerPoint: editingRule.type === 'flat_rate' ? String(editingRule.config.amountPerPoint) : '100',
                category: editingRule.type === 'flat_rate' ? editingRule.config.category || '' : '',
                maxPerDay: editingRule.type === 'daily_cap' ? String(editingRule.config.maxPerDay) : '1000',
            });
        } else {
            setForm(emptyForm);
        }
    }, [editingRule]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const config =
            form.type === 'flat_rate'
                ? { amountPerPoint: Number(form.amountPerPoint), ...(form.category ? { category: form.category } : {}) }
                : { maxPerDay: Number(form.maxPerDay) };
        onSubmit({ name: form.name, type: form.type, config });
    };

    return (
        <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-900">
                {editingRule ? `Edit rule: ${editingRule.name}` : 'Create rule'}
            </h3>

            <label className="mt-4 block text-xs font-medium text-gray-500">Name</label>
            <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                placeholder="e.g. Dining bonus"
            />

            <label className="mt-3 block text-xs font-medium text-gray-500">Type</label>
            <select
                value={form.type}
                disabled={Boolean(editingRule)}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:bg-gray-50 disabled:text-gray-400"
            >
                <option value="flat_rate">flat_rate</option>
                <option value="daily_cap">daily_cap</option>
            </select>
            {editingRule && <p className="mt-1 text-xs text-gray-400">Type can't be changed after creation.</p>}

            {form.type === 'flat_rate' && (
                <>
                    <label className="mt-3 block text-xs font-medium text-gray-500">₹ spent per point</label>
                    <input
                        required
                        type="number"
                        min="1"
                        value={form.amountPerPoint}
                        onChange={(e) => setForm({ ...form, amountPerPoint: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                    {Number(form.amountPerPoint) > 0 && (
                        <p className="mt-1 text-xs text-gray-400">
                            → {formatFlatRateConfig({ amountPerPoint: form.amountPerPoint, category: form.category })}
                        </p>
                    )}
                    <label className="mt-3 block text-xs font-medium text-gray-500">Category (optional)</label>
                    <input
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        placeholder="e.g. dining — leave blank to apply to all categories"
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                </>
            )}

            {form.type === 'daily_cap' && (
                <>
                    <label className="mt-3 block text-xs font-medium text-gray-500">Max points per day</label>
                    <input
                        required
                        type="number"
                        min="1"
                        value={form.maxPerDay}
                        onChange={(e) => setForm({ ...form, maxPerDay: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                </>
            )}

            {error && (
                <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {error}
                </div>
            )}

            <div className="mt-4 flex gap-2">
                <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60"
                >
                    {submitting ? 'Saving…' : editingRule ? 'Update rule' : 'Create rule'}
                </button>
                {editingRule && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
}

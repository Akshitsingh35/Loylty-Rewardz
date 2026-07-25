import { useEffect, useState } from 'react';
import { ListChecks } from 'lucide-react';
import { api } from '../api/client';
import { RuleCard } from '../components/RuleCard';
import { RuleForm } from '../components/RuleForm';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../components/Toast';

const filters = [
    { label: 'All', value: null },
    { label: 'Active', value: true },
    { label: 'Inactive', value: false },
];

export function Rules() {
    const [rules, setRules] = useState([]);
    const [filter, setFilter] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editingRule, setEditingRule] = useState(null);
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [toggleErrors, setToggleErrors] = useState({});
    const [togglingId, setTogglingId] = useState(null);
    const toast = useToast();

    const load = () => {
        setLoading(true);
        api
            .listRules(filter)
            .then(setRules)
            .finally(() => setLoading(false));
    };

    useEffect(load, [filter]);

    const handleSubmit = async (payload) => {
        setSubmitting(true);
        setFormError('');
        try {
            if (editingRule) {
                await api.updateRule(editingRule.id, { name: payload.name, config: payload.config });
                toast.success(`Updated rule "${payload.name}"`);
            } else {
                await api.createRule(payload);
                toast.success(`Created rule "${payload.name}"`);
            }
            setEditingRule(null);
            load();
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleToggle = async (rule) => {
        setTogglingId(rule.id);
        setToggleErrors((prev) => ({ ...prev, [rule.id]: null }));
        try {
            if (rule.active) {
                await api.deactivateRule(rule.id);
                toast.success(`Deactivated "${rule.name}"`);
            } else {
                await api.activateRule(rule.id);
                toast.success(`Activated "${rule.name}"`);
            }
            load();
        } catch (err) {
            setToggleErrors((prev) => ({ ...prev, [rule.id]: err.message }));
            toast.error(err.message);
        } finally {
            setTogglingId(null);
        }
    };

    return (
        <div>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-semibold text-gray-900">Rules</h1>
                    <p className="mt-1 text-sm text-gray-500">Manage accrual rules that evaluate every transaction.</p>
                </div>
                <div className="flex gap-1 rounded-lg border border-gray-200 bg-white p-1">
                    {filters.map((f) => (
                        <button
                            key={f.label}
                            onClick={() => setFilter(f.value)}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${filter === f.value ? 'bg-accent text-white' : 'text-gray-500 hover:bg-gray-50'
                                }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    {loading ? (
                        <div className="rounded-xl border border-gray-200 bg-white px-4 py-8 text-center text-sm text-gray-400">
                            Loading…
                        </div>
                    ) : rules.length === 0 ? (
                        <EmptyState icon={ListChecks} title="No rules yet" description="Create your first rule using the form." />
                    ) : (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {rules.map((rule) => (
                                <RuleCard
                                    key={rule.id}
                                    rule={rule}
                                    onEdit={setEditingRule}
                                    onToggle={handleToggle}
                                    busy={togglingId === rule.id}
                                    error={toggleErrors[rule.id]}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div>
                    <RuleForm
                        editingRule={editingRule}
                        onSubmit={handleSubmit}
                        onCancel={() => {
                            setEditingRule(null);
                            setFormError('');
                        }}
                        submitting={submitting}
                        error={formError}
                    />
                </div>
            </div>
        </div>
    );
}

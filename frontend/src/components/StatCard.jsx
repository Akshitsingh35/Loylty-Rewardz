export function StatCard({ label, value, icon: Icon, hint }) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">{label}</span>
                {Icon && (
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-accent">
                        <Icon size={16} />
                    </span>
                )}
            </div>
            <div className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">{value}</div>
            {hint && <div className="mt-1 text-xs text-gray-400">{hint}</div>}
        </div>
    );
}

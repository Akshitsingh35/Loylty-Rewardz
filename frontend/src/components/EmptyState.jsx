export function EmptyState({ icon: Icon, title, description }) {
    return (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-gray-50/50 px-6 py-10 text-center">
            {Icon && <Icon size={28} className="text-gray-300" />}
            <p className="text-sm font-medium text-gray-600">{title}</p>
            {description && <p className="text-xs text-gray-400">{description}</p>}
        </div>
    );
}

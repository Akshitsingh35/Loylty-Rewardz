import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, ListChecks, ArrowLeftRight, Users, Coins } from 'lucide-react';

const navItems = [
    { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/rules', label: 'Rules', icon: ListChecks },
    { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
    { to: '/users', label: 'Users', icon: Users },
];

export function Layout() {
    return (
        <div className="flex min-h-screen bg-surface-muted">
            <aside className="flex w-60 shrink-0 flex-col border-r border-gray-200 bg-white">
                <div className="flex items-center gap-2 px-5 py-5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
                        <Coins size={16} />
                    </span>
                    <span className="text-sm font-semibold text-gray-900">Points Engine</span>
                </div>
                <nav className="flex flex-col gap-0.5 px-3">
                    {navItems.map(({ to, label, icon: Icon, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            className={({ isActive }) =>
                                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-indigo-50 text-accent' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                }`
                            }
                        >
                            <Icon size={16} />
                            {label}
                        </NavLink>
                    ))}
                </nav>
                <div className="mt-auto px-5 py-4 text-xs text-gray-400">
                    Local dev dashboard
                </div>
            </aside>
            <main className="flex-1 overflow-y-auto">
                <div className="mx-auto max-w-6xl px-8 py-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

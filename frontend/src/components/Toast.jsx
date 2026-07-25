import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, XCircle, X } from 'lucide-react';

const ToastContext = createContext(null);

let idCounter = 0;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const remove = useCallback((id) => {
        setToasts((current) => current.filter((t) => t.id !== id));
    }, []);

    const push = useCallback((message, type = 'success') => {
        const id = ++idCounter;
        setToasts((current) => [...current, { id, message, type }]);
        setTimeout(() => remove(id), 4500);
    }, [remove]);

    const value = {
        success: (message) => push(message, 'success'),
        error: (message) => push(message, 'error'),
    };

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 w-80">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 shadow-lg text-sm ${t.type === 'success'
                                ? 'bg-white border-emerald-200 text-emerald-800'
                                : 'bg-white border-red-200 text-red-800'
                            }`}
                    >
                        {t.type === 'success' ? (
                            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" />
                        ) : (
                            <XCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
                        )}
                        <span className="flex-1">{t.message}</span>
                        <button onClick={() => remove(t.id)} className="text-gray-400 hover:text-gray-600">
                            <X size={14} />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within ToastProvider');
    return ctx;
}

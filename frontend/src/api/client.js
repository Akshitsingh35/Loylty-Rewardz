const jsonHeaders = { 'Content-Type': 'application/json' };

async function handle(res) {
    let data = null;
    try {
        data = await res.json();
    } catch {
        data = null;
    }
    if (!res.ok) {
        const message = (data && data.error) || `Request failed with status ${res.status}`;
        const error = new Error(message);
        error.status = res.status;
        error.body = data;
        throw error;
    }
    return data;
}

export const api = {
    // Rules
    listRules: (active) => {
        const query = active == null ? '' : `?active=${active}`;
        return fetch(`/api/rules${query}`).then(handle);
    },
    createRule: (payload) =>
        fetch('/api/rules', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(payload) }).then(handle),
    updateRule: (id, payload) =>
        fetch(`/api/rules/${id}`, { method: 'PATCH', headers: jsonHeaders, body: JSON.stringify(payload) }).then(handle),
    activateRule: (id) => fetch(`/api/rules/${id}/activate`, { method: 'POST' }).then(handle),
    deactivateRule: (id) => fetch(`/api/rules/${id}/deactivate`, { method: 'POST' }).then(handle),

    // Transactions
    createTransaction: (payload) =>
        fetch('/api/transactions', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(payload) }).then(handle),

    // Users
    getBalance: (userId) => fetch(`/api/users/${encodeURIComponent(userId)}/balance`).then(handle),
    getHistory: (userId) => fetch(`/api/users/${encodeURIComponent(userId)}/history`).then(handle),
};

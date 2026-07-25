export const evaluators = {
    flat_rate: (txn, config) => {
        if (config.category && txn.category !== config.category) return 0;
        const amountPerPoint = Number(config.amountPerPoint);
        if (!amountPerPoint || amountPerPoint <= 0) return 0;
        const amount = Number(txn.amount);
        if (!Number.isFinite(amount) || amount <= 0) return 0;
        return Math.floor(amount / amountPerPoint);
    },
    daily_cap: (_txn, config) => {
        const maxPerDay = Number(config.maxPerDay);
        if (!Number.isFinite(maxPerDay)) return 0;
        return maxPerDay;
    }
};

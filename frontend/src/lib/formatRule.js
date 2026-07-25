export function formatFlatRateConfig(config) {
    const base = `Earn 1 point per ₹${config.amountPerPoint} spent`;
    return config.category ? `${base} (${config.category} only)` : base;
}

export function formatDailyCapConfig(config) {
    return `Max ${config.maxPerDay} points per day`;
}

export function formatRuleConfig(rule) {
    if (rule.type === 'flat_rate') {
        return formatFlatRateConfig(rule.config);
    }
    if (rule.type === 'daily_cap') {
        return formatDailyCapConfig(rule.config);
    }
    return JSON.stringify(rule.config);
}

export function ruleTypeLabel(type) {
    if (type === 'flat_rate') return 'Flat rate';
    if (type === 'daily_cap') return 'Daily cap';
    return type;
}

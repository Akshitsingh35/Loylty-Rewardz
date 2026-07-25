export function formatRuleConfig(rule) {
    if (rule.type === 'flat_rate') {
        const base = `1 point per ₹${rule.config.amountPerPoint}`;
        return rule.config.category ? `${base} (category: ${rule.config.category})` : `${base} (all categories)`;
    }
    if (rule.type === 'daily_cap') {
        return `Max ${rule.config.maxPerDay} points / user / day`;
    }
    return JSON.stringify(rule.config);
}

export function ruleTypeLabel(type) {
    if (type === 'flat_rate') return 'Flat rate';
    if (type === 'daily_cap') return 'Daily cap';
    return type;
}

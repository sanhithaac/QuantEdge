const math = require('mathjs');

/**
 * Standard Normal CDF approximation
 */
function normCDF(x) {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp(-x * x / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p;
}

/**
 * Standard Normal PDF
 */
function normPDF(x) {
    return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

/**
 * Black-Scholes Pricing Model
 */
function blackScholes(S, K, T, r, sigma, optionType = 'call') {
    if (T <= 0) return optionType === 'call' ? Math.max(0, S - K) : Math.max(0, K - S);

    const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
    const d2 = d1 - sigma * Math.sqrt(T);

    if (optionType === 'call') {
        return S * normCDF(d1) - K * Math.exp(-r * T) * normCDF(d2);
    } else {
        return K * Math.exp(-r * T) * normCDF(-d2) - S * normCDF(-d1);
    }
}

/**
 * Calculate Greeks using Black-Scholes
 */
function calculateGreeks(S, K, T, r, sigma, optionType = 'call') {
    if (T <= 0) return { delta: 0, gamma: 0, theta: 0, vega: 0, rho: 0 };

    const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
    const d2 = d1 - sigma * Math.sqrt(T);

    const pdf_d1 = normPDF(d1);
    const cdf_d1 = normCDF(d1);
    const cdf_d2 = normCDF(d2);

    let delta, theta, rho;

    if (optionType === 'call') {
        delta = cdf_d1;
        theta = -(S * sigma * pdf_d1) / (2 * Math.sqrt(T)) - r * K * Math.exp(-r * T) * cdf_d2;
        rho = K * T * Math.exp(-r * T) * cdf_d2;
    } else {
        delta = cdf_d1 - 1;
        theta = -(S * sigma * pdf_d1) / (2 * Math.sqrt(T)) + r * K * Math.exp(-r * T) * normCDF(-d2);
        rho = -K * T * Math.exp(-r * T) * normCDF(-d2);
    }

    const gamma = pdf_d1 / (S * sigma * Math.sqrt(T));
    const vega = S * Math.sqrt(T) * pdf_d1;

    return {
        delta,
        gamma,
        theta: theta / 365, // Daily theta
        vega: vega / 100,   // Vega per 1% change
        rho: rho / 100      // Rho per 1% change
    };
}

/**
 * Binomial Tree Pricing (CRR Model)
 */
function binomialTree(S, K, T, r, sigma, optionType = 'call', steps = 100) {
    const dt = T / steps;
    const u = Math.exp(sigma * Math.sqrt(dt));
    const d = 1 / u;
    const p = (Math.exp(r * dt) - d) / (u - d);
    const q = 1 - p;

    let prices = new Array(steps + 1);
    for (let i = 0; i <= steps; i++) {
        const ST = S * Math.pow(u, steps - i) * Math.pow(d, i);
        prices[i] = optionType === 'call' ? Math.max(0, ST - K) : Math.max(0, K - ST);
    }

    for (let j = steps - 1; j >= 0; j--) {
        for (let i = 0; i <= j; i++) {
            prices[i] = Math.exp(-r * dt) * (p * prices[i] + q * prices[i + 1]);
        }
    }

    return prices[0];
}

/**
 * Monte Carlo Simulation
 */
function monteCarlo(S, K, T, r, sigma, optionType = 'call', simulations = 100000) {
    let sumPayoffs = 0;
    const drift = (r - 0.5 * sigma * sigma) * T;
    const vol = sigma * Math.sqrt(T);

    for (let i = 0; i < simulations; i++) {
        const epsilon = Math.sqrt(-2 * Math.log(Math.random())) * Math.cos(2 * Math.PI * Math.random()); // Box-Muller
        const ST = S * Math.exp(drift + vol * epsilon);
        const payoff = optionType === 'call' ? Math.max(0, ST - K) : Math.max(0, K - ST);
        sumPayoffs += payoff;
    }

    return Math.exp(-r * T) * (sumPayoffs / simulations);
}

module.exports = {
    blackScholes,
    calculateGreeks,
    binomialTree,
    monteCarlo
};

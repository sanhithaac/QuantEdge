#include "pricing_engine.hpp"
#include <iostream>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

namespace QuantEngine {

double black_scholes(double S, double K, double T, double r, double sigma, const std::string& option_type) {
    if (T <= 0) return (option_type == "call") ? std::max(0.0, S - K) : std::max(0.0, K - S);

    double d1 = (std::log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * std::sqrt(T));
    double d2 = d1 - sigma * std::sqrt(T);

    if (option_type == "call") {
        return S * standard_normal_cdf(d1) - K * std::exp(-r * T) * standard_normal_cdf(d2);
    } else {
        return K * std::exp(-r * T) * standard_normal_cdf(-d2) - S * standard_normal_cdf(-d1);
    }
}

Greeks calculate_greeks(double S, double K, double T, double r, double sigma, const std::string& option_type) {
    double d1 = (std::log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * std::sqrt(T));
    double d2 = d1 - sigma * std::sqrt(T);
    
    double pdf_d1 = standard_normal_pdf(d1);
    double cdf_d1 = standard_normal_cdf(d1);
    double cdf_d2 = standard_normal_cdf(d2);

    Greeks g;
    if (option_type == "call") {
        g.delta = cdf_d1;
        g.theta = -(S * sigma * pdf_d1) / (2 * std::sqrt(T)) - r * K * std::exp(-r * T) * cdf_d2;
        g.rho = K * T * std::exp(-r * T) * cdf_d2;
    } else {
        g.delta = cdf_d1 - 1.0;
        g.theta = -(S * sigma * pdf_d1) / (2 * std::sqrt(T)) + r * K * std::exp(-r * T) * standard_normal_cdf(-d2);
        g.rho = -K * T * std::exp(-r * T) * standard_normal_cdf(-d2);
    }

    g.gamma = pdf_d1 / (S * sigma * std::sqrt(T));
    g.vega = S * std::sqrt(T) * pdf_d1;

    return g;
}

double binomial_tree(double S, double K, double T, double r, double sigma, const std::string& option_type, int steps) {
    double dt = T / steps;
    double u = std::exp(sigma * std::sqrt(dt));
    double d = 1.0 / u;
    double p = (std::exp(r * dt) - d) / (u - d);
    double q = 1.0 - p;

    std::vector<double> prices(steps + 1);
    std::vector<double> values(steps + 1);

    for (int i = 0; i <= steps; ++i) {
        prices[i] = S * std::pow(u, steps - i) * std::pow(d, i);
        if (option_type == "call") {
            values[i] = std::max(0.0, prices[i] - K);
        } else {
            values[i] = std::max(0.0, K - prices[i]);
        }
    }

    for (int j = steps - 1; j >= 0; --j) {
        for (int i = 0; i <= j; ++i) {
            values[i] = std::exp(-r * dt) * (p * values[i] + q * values[i + 1]);
            // American options: check for early exercise
            // if (american) values[i] = std::max(values[i], exercise_value);
        }
    }

    return values[0];
}

double monte_carlo(double S, double K, double T, double r, double sigma, const std::string& option_type, int simulations) {
    double nudt = (r - 0.5 * sigma * sigma) * T;
    double sigdt = sigma * std::sqrt(T);

    std::random_device rd;
    std::mt19937 gen(rd());
    std::normal_distribution<double> dist(0.0, 1.0);

    double sum_payoffs = 0.0;
    bool is_call = (option_type == "call");

    for (int i = 0; i < simulations; ++i) {
        double ST = S * std::exp(nudt + sigdt * dist(gen));
        double payoff = is_call ? std::max(0.0, ST - K) : std::max(0.0, K - ST);
        sum_payoffs += payoff;
    }

    return std::exp(-r * T) * (sum_payoffs / simulations);
}

} // namespace QuantEngine

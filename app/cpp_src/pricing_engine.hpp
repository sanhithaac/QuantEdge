#ifndef PRICING_ENGINE_HPP
#define PRICING_ENGINE_HPP

#include <string>
#include <vector>
#include <cmath>
#include <algorithm>
#include <random>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

namespace QuantEngine {

struct Greeks {
    double delta;
    double gamma;
    double theta;
    double vega;
    double rho;
};

// Cumulative Distribution Function for Standard Normal Distribution
inline double standard_normal_cdf(double x) {
    return 0.5 * (1.0 + std::erf(x / std::sqrt(2.0)));
}

inline double standard_normal_pdf(double x) {
    return (1.0 / std::sqrt(2.0 * M_PI)) * std::exp(-0.5 * x * x);
}

// Black-Scholes Formula
double black_scholes(double S, double K, double T, double r, double sigma, const std::string& option_type);

// Greeks Calculation
Greeks calculate_greeks(double S, double K, double T, double r, double sigma, const std::string& option_type);

// Binomial Tree (CRR Model)
double binomial_tree(double S, double K, double T, double r, double sigma, const std::string& option_type, int steps);

// Monte Carlo Simulation
double monte_carlo(double S, double K, double T, double r, double sigma, const std::string& option_type, int simulations);

} // namespace QuantEngine

#endif

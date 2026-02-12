#include <pybind11/pybind11.h>
#include <pybind11/stl.h>
#include "pricing_engine.hpp"

namespace py = pybind11;

PYBIND11_MODULE(quant_pricing, m) {
    m.doc() = "High-performance option pricing engine implemented in C++";

    py::class_<QuantEngine::Greeks>(m, "Greeks")
        .def_readwrite("delta", &QuantEngine::Greeks::delta)
        .def_readwrite("gamma", &QuantEngine::Greeks::gamma)
        .def_readwrite("theta", &QuantEngine::Greeks::theta)
        .def_readwrite("vega", &QuantEngine::Greeks::vega)
        .def_readwrite("rho", &QuantEngine::Greeks::rho);

    m.def("black_scholes", &QuantEngine::black_scholes, 
          "Calculate Black-Scholes option price",
          py::arg("S"), py::arg("K"), py::arg("T"), py::arg("r"), py::arg("sigma"), py::arg("option_type"));

    m.def("calculate_greeks", &QuantEngine::calculate_greeks,
          "Calculate analytical Greeks",
          py::arg("S"), py::arg("K"), py::arg("T"), py::arg("r"), py::arg("sigma"), py::arg("option_type"));

    m.def("binomial_tree", &QuantEngine::binomial_tree,
          "Calculate option price using Binomial Tree (CRR)",
          py::arg("S"), py::arg("K"), py::arg("T"), py::arg("r"), py::arg("sigma"), py::arg("option_type"), py::arg("steps") = 100);

    m.def("monte_carlo", &QuantEngine::monte_carlo,
          "Calculate option price using Monte Carlo simulation",
          py::arg("S"), py::arg("K"), py::arg("T"), py::arg("r"), py::arg("sigma"), py::arg("option_type"), py::arg("simulations") = 100000);
}

from setuptools import setup, Extension
import sys
import os

# Try to import pybind11, if not available, we'll need it for setup
try:
    import pybind11
    from pybind11.setup_helpers import Pybind11Extension, build_ext
except ImportError:
    # If not installed, we can't use build_ext from pybind11
    from setuptools.command.build_ext import build_ext
    
    class Pybind11Extension(Extension):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, **kwargs)

# Define the C++ extension
ext_modules = [
    Pybind11Extension(
        "app.quant_pricing",
        ["app/cpp_src/pricing_engine.cpp", "app/cpp_src/bindings.cpp"],
        include_dirs=["app/cpp_src"],
        language='c++',
    ),
]

setup(
    name="quant_pricing",
    version="1.0.0",
    author="QuantEdge",
    description="High-performance C++ pricing engine",
    ext_modules=ext_modules,
    cmdclass={"build_ext": build_ext},
    zip_safe=False,
    python_requires=">=3.7",
)

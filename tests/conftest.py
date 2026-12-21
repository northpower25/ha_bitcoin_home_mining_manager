"""Offline test bootstrap that avoids importing Home Assistant's integration loader."""

import sys
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).parents[1]
PACKAGE = "custom_components.bitcoin_home_mining_manager"

if PACKAGE not in sys.modules:
    custom_components = ModuleType("custom_components")
    custom_components.__path__ = [str(ROOT / "custom_components")]
    integration = ModuleType(PACKAGE)
    integration.__path__ = [
        str(ROOT / "custom_components" / "bitcoin_home_mining_manager")
    ]
    sys.modules["custom_components"] = custom_components
    sys.modules[PACKAGE] = integration

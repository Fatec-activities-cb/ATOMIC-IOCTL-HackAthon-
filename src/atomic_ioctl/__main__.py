"""CLI mínima: ``python -m atomic_ioctl`` ou ``atomic-ioctl``."""

from __future__ import annotations

import json
import sys

from . import describe


def main() -> int:
    """Imprime os metadados do pacote em JSON."""
    json.dump(describe(), sys.stdout, indent=2, ensure_ascii=False)
    sys.stdout.write("\n")
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(main())

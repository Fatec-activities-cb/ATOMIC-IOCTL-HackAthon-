"""Ferramentas experimentais do projeto ATOMIC IOCTL.

Este pacote é o ponto de entrada do código Python do hackathon. A API ainda é
mínima de propósito: o objetivo inicial é ter um pipeline de CI/CD confiável
antes de adicionar a lógica de inspeção de ``ioctl``.
"""

from __future__ import annotations

__all__ = ["__version__", "describe"]

__version__ = "0.1.0"


def describe() -> dict[str, str]:
    """Retorna metadados básicos do pacote.

    Útil para smoke tests e para a página de documentação.

    Returns:
        Dicionário com ``name``, ``version`` e ``python`` (versão em execução).
    """
    import platform

    return {
        "name": "atomic-ioctl",
        "version": __version__,
        "python": platform.python_version(),
    }

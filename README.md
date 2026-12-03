# ATOMIC IOCTL

Ferramentas experimentais em Python do projeto **ATOMIC IOCTL**, desenvolvido no
HackAthon da Fatec.

[![CI](https://github.com/Fatec-activities-cb/ATOMIC-IOCTL-HackAthon-/actions/workflows/ci.yml/badge.svg)](https://github.com/Fatec-activities-cb/ATOMIC-IOCTL-HackAthon-/actions/workflows/ci.yml)
[![Deploy Pages](https://github.com/Fatec-activities-cb/ATOMIC-IOCTL-HackAthon-/actions/workflows/pages.yml/badge.svg)](https://github.com/Fatec-activities-cb/ATOMIC-IOCTL-HackAthon-/actions/workflows/pages.yml)
[![Docs](https://img.shields.io/badge/docs-GitHub%20Pages-4b0082)](https://fatec-activities-cb.github.io/ATOMIC-IOCTL-HackAthon-/)

## O que este repositório entrega hoje

- Pacote Python instalável em `src/atomic_ioctl`.
- Testes com `pytest` e cobertura via `pytest-cov`.
- Lint e formatação com `ruff`.
- **CI** no GitHub Actions em Python 3.10, 3.11, 3.12 e 3.13.
- **CD** publicando a documentação HTML no GitHub Pages.
- Relatório de cobertura HTML como artefato do workflow de CI.

> O código de inspeção de `ioctl` entra depois; a base de automação já está pronta
> para receber os módulos reais sem retrabalho de pipeline.

## Desenvolvimento local

```bash
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
pytest
ruff check .
ruff format --check .
```

Para rodar a documentação localmente:

```bash
pip install -e ".[docs]"
mkdocs serve
```

## Estrutura

```text
.
├── .github/workflows/ci.yml     # lint + testes em matriz
├── .github/workflows/pages.yml  # build e deploy do site
├── docs/                        # páginas Markdown do MkDocs
├── src/atomic_ioctl/            # pacote Python
├── tests/                       # testes
├── mkdocs.yml                   # configuração do site
└── pyproject.toml               # metadados, dependências e ferramentas
```

## Comandos úteis

| Comando | Descrição |
| --- | --- |
| `pytest` | Roda os testes e gera `htmlcov/` |
| `ruff check .` | Verifica lint |
| `ruff format .` | Formata o código |
| `mkdocs serve` | Pré-visualiza o site em `http://127.0.0.1:8000` |
| `mkdocs build --strict` | Gera o site em `site/` como no CI |

## Documentação online

Depois do merge na `main`, o site fica em:

<https://fatec-activities-cb.github.io/ATOMIC-IOCTL-HackAthon-/>

## Licença

AGPL-3.0-or-later. Veja [LICENSE](LICENSE).

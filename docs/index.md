# ATOMIC IOCTL

Bem-vindo à documentação do projeto **ATOMIC IOCTL**, criado no HackAthon da
Fatec. Este site é gerado automaticamente a partir de Markdown e publicado no
GitHub Pages a cada push na branch `main`.

## Pipeline em uma olhada

```text
push / pull request
        │
        ▼
┌──────────────┐     ┌────────────────────────────┐
│ Ruff + format│ ──▶ │ pytest 3.10 · 3.11 · 3.12  │
└──────────────┘     │         · 3.13             │
                     └─────────────┬──────────────┘
                                   │ push na main
                                   ▼
                     ┌────────────────────────────┐
                     │ MkDocs Material → Pages    │
                     └────────────────────────────┘
```

- **CI:** [`.github/workflows/ci.yml`](https://github.com/Fatec-activities-cb/ATOMIC-IOCTL-HackAthon-/blob/main/.github/workflows/ci.yml)
- **CD:** [`.github/workflows/pages.yml`](https://github.com/Fatec-activities-cb/ATOMIC-IOCTL-HackAthon-/blob/main/.github/workflows/pages.yml)

## Início rápido

```bash
git clone https://github.com/Fatec-activities-cb/ATOMIC-IOCTL-HackAthon-.git
cd ATOMIC-IOCTL-HackAthon-
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev,docs]"
pytest
mkdocs serve
```

## Pacote

O pacote `atomic_ioctl` ainda é um esqueleto deliberadamente pequeno. Ele existe
para validar instalação, CLI, testes e documentação antes da implementação da
lógica de `ioctl`.

```bash
atomic-ioctl
# ou
python -m atomic_ioctl
```

Saída esperada:

```json
{
  "name": "atomic-ioctl",
  "version": "0.1.0",
  "python": "3.12.x"
}
```

## Próximos passos sugeridos

- Adicionar os módulos de leitura/decodificação de `ioctl`.
- Escrever testes com dados reais ou fixtures.
- Publicar o relatório de cobertura junto ao site, se necessário.
- Configurar proteção de branch exigindo o check `CI`.

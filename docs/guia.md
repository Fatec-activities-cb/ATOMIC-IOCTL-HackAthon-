# Guia de desenvolvimento

## Requisitos

- Python 3.10 ou superior
- Git
- (Opcional) `gh` CLI para gerenciar o repositório

## Ambiente virtual

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -e ".[dev,docs]"
```

## Testes

```bash
pytest                  # testes + cobertura no terminal + htmlcov/
pytest -k cli           # apenas testes com "cli" no nome
pytest --cov-report=term-missing
```

O relatório HTML fica em `htmlcov/index.html`. No CI, ele é publicado como
artefato `coverage-html` no job de Python 3.12.

## Lint e formatação

```bash
ruff check .            # encontra problemas
ruff check . --fix      # corrige o que for seguro
ruff format .           # formata
ruff format --check .   # valida no CI
```

As regras ativas são `E`, `F`, `I`, `UP`, `B` e `SIM`, com linha máxima de 100
caracteres.

## Documentação

```bash
mkdocs serve            # http://127.0.0.1:8000
mkdocs build --strict   # mesmo comando usado no deploy
```

O site usa **MkDocs Material** e gera a referência da API com **mkdocstrings**.
Basta adicionar docstrings Google-style no código.

## Como o deploy funciona

1. Um push na `main` dispara `Deploy GitHub Pages`.
2. O workflow instala `.[docs]` e roda `mkdocs build --strict`.
3. O conteúdo de `site/` é enviado como artefato do Pages.
4. O job `deploy` publica no ambiente `github-pages`.

### Primeira ativação

O Pages precisa estar configurado com **Source: GitHub Actions**:

```bash
gh api --method POST \
  repos/Fatec-activities-cb/ATOMIC-IOCTL-HackAthon-/pages \
  -f build_type=workflow
```

Se o site já existir:

```bash
gh api --method PUT \
  repos/Fatec-activities-cb/ATOMIC-IOCTL-HackAthon-/pages \
  -f build_type=workflow
```

## Adicionando um novo módulo

1. Crie `src/atomic_ioctl/meu_modulo.py` com docstrings.
2. Adicione testes em `tests/test_meu_modulo.py`.
3. Rode `ruff check .`, `ruff format .` e `pytest`.
4. Atualize `docs/api.md` se quiser expor a API na documentação.
5. Abra um pull request.

O CI precisa passar antes do merge. Depois do merge, o Pages atualiza sozinho.
